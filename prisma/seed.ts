/* eslint-disable no-console */
import {
  AppointmentStatus,
  PrismaClient,
  RecordStatus,
  ResultStatus,
  Role,
} from '@prisma/client';
import * as argon2 from 'argon2';

// Reuse the existing frontend mock data as the single source of truth.
import { departments } from '../../web/lib/data/departments';
import { doctors } from '../../web/lib/data/doctors';
import { blogPosts } from '../../web/lib/data/blog';
import { testimonials } from '../../web/lib/data/testimonials';
import {
  portalAppointments,
  portalPrescriptions,
  portalRecords,
  portalResults,
} from '../../web/lib/data/portal';

const prisma = new PrismaClient();

// Department `icon` is a Lucide component in the frontend; store the NAME here.
const DEPT_ICONS: Record<string, string> = {
  cardiology: 'Heart',
  neurology: 'Brain',
  pediatrics: 'Baby',
  orthopedics: 'Bone',
  radiology: 'ScanLine',
  dentistry: 'Stethoscope',
  oncology: 'Ribbon',
  gynecology: 'Activity',
  'emergency-medicine': 'Ambulance',
  'laboratory-services': 'FlaskConical',
};

async function seedDepartments() {
  for (let i = 0; i < departments.length; i++) {
    const d = departments[i];
    const data = {
      slug: d.slug,
      name: d.name,
      icon: DEPT_ICONS[d.slug] ?? 'Stethoscope',
      tagline: d.tagline,
      description: d.description,
      highlights: d.highlights,
      procedures: d.procedures,
      image: d.image,
      accent: d.accent,
      order: i,
    };
    await prisma.department.upsert({
      where: { slug: d.slug },
      create: { id: d.slug, ...data },
      update: data,
    });
  }
}

async function seedDoctors() {
  for (const doc of doctors) {
    const { departmentSlug, id, ...rest } = doc;
    await prisma.doctor.upsert({
      where: { id },
      create: { id, departmentId: departmentSlug, ...rest },
      update: { departmentId: departmentSlug, ...rest },
    });
  }
}

async function seedBlog() {
  for (const p of blogPosts) {
    const data = { ...p, date: new Date(p.date) };
    await prisma.blogPost.upsert({
      where: { slug: p.slug },
      create: data,
      update: data,
    });
  }
}

async function seedTestimonials() {
  for (let i = 0; i < testimonials.length; i++) {
    const t = testimonials[i];
    const data = { ...t, order: i, published: true };
    await prisma.testimonial.upsert({
      where: { id: t.id },
      create: data,
      update: data,
    });
  }
}

async function seedUsers() {
  const adminHash = await argon2.hash('Admin123!');
  await prisma.user.upsert({
    where: { email: 'admin@lifecare.test' },
    create: {
      email: 'admin@lifecare.test',
      name: 'LifeCare Admin',
      role: Role.ADMIN,
      passwordHash: adminHash,
    },
    update: { role: Role.ADMIN },
  });

  // Link a doctor account to an existing catalog doctor.
  const doctorHash = await argon2.hash('Doctor123!');
  const doctorUser = await prisma.user.upsert({
    where: { email: 'doctor@lifecare.test' },
    create: {
      email: 'doctor@lifecare.test',
      name: 'Dr. Amara Okafor',
      role: Role.DOCTOR,
      passwordHash: doctorHash,
    },
    update: { role: Role.DOCTOR },
  });
  await prisma.doctor.update({
    where: { id: 'dr-amara-okafor' },
    data: { userId: doctorUser.id },
  });

  // Demo patient with portal data.
  const patientHash = await argon2.hash('Password123!');
  const patientUser = await prisma.user.upsert({
    where: { email: 'patient@lifecare.test' },
    create: {
      email: 'patient@lifecare.test',
      name: 'Jane Doe',
      role: Role.PATIENT,
      passwordHash: patientHash,
      patient: {
        create: { patientId: 'LC-100100', phone: '+1 (800) 555-0142' },
      },
    },
    update: {},
    include: { patient: true },
  });
  return patientUser;
}

async function seedPortal(patientId: string, patientName: string, patientEmail: string) {
  const docs = await prisma.doctor.findMany({ select: { id: true, name: true } });
  const docByName = new Map(docs.map((d) => [d.name, d.id]));
  const depts = await prisma.department.findMany({
    select: { id: true, name: true },
  });
  const deptByName = new Map(depts.map((d) => [d.name, d.id]));

  for (const a of portalAppointments) {
    await prisma.appointment.upsert({
      where: { id: a.id },
      create: {
        id: a.id,
        reference: `LC-${a.id.toUpperCase()}`,
        patientId,
        doctorId: docByName.get(a.doctor)!,
        departmentId: deptByName.get(a.department)!,
        date: new Date(a.date),
        timeSlot: a.time,
        type: a.type,
        status: a.status.toUpperCase() as AppointmentStatus,
        patientType: 'RETURNING',
        name: patientName,
        email: patientEmail,
        phone: '+1 (800) 555-0142',
      },
      update: { status: a.status.toUpperCase() as AppointmentStatus },
    });
  }

  for (const rx of portalPrescriptions) {
    await prisma.prescription.upsert({
      where: { id: rx.id },
      create: {
        id: rx.id,
        patientId,
        prescribedBy: rx.prescribedBy,
        doctorId: docByName.get(rx.prescribedBy) ?? null,
        medication: rx.medication,
        dosage: rx.dosage,
        date: new Date(rx.date),
        refills: rx.refills,
        active: rx.active,
      },
      update: { refills: rx.refills, active: rx.active },
    });
  }

  for (const r of portalResults) {
    await prisma.testResult.upsert({
      where: { id: r.id },
      create: {
        id: r.id,
        patientId,
        test: r.test,
        date: new Date(r.date),
        status: r.status.toUpperCase() as ResultStatus,
        value: r.value,
      },
      update: { status: r.status.toUpperCase() as ResultStatus, value: r.value },
    });
  }

  for (const rec of portalRecords) {
    await prisma.medicalRecord.upsert({
      where: { id: rec.id },
      create: {
        id: rec.id,
        patientId,
        title: rec.title,
        doctorName: rec.doctor,
        departmentName: rec.department,
        doctorId: docByName.get(rec.doctor) ?? null,
        date: new Date(rec.date),
        status: rec.status.toUpperCase() as RecordStatus,
        summary: rec.summary,
      },
      update: { summary: rec.summary },
    });
  }
}

async function main() {
  await seedDepartments();
  await seedDoctors();
  await seedBlog();
  await seedTestimonials();
  const patientUser = await seedUsers();
  const patient = patientUser.patient!;
  await seedPortal(patient.id, patientUser.name, patientUser.email);

  const [departmentsCount, doctorsCount, blogCount, testimonialsCount, usersCount] =
    await Promise.all([
      prisma.department.count(),
      prisma.doctor.count(),
      prisma.blogPost.count(),
      prisma.testimonial.count(),
      prisma.user.count(),
    ]);

  console.log('Seed complete:', {
    departments: departmentsCount,
    doctors: doctorsCount,
    blogPosts: blogCount,
    testimonials: testimonialsCount,
    users: usersCount,
  });
  console.log('Logins → admin@lifecare.test / Admin123!');
  console.log('         doctor@lifecare.test / Doctor123!');
  console.log('         patient@lifecare.test / Password123!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import cookieParser from 'cookie-parser';
import { AppModule } from '../src/app.module';

describe('Auth & RBAC (e2e)', () => {
  let app: INestApplication;
  const email = `e2e_${Date.now()}@example.com`;
  let token = '';

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers a patient and returns an access token', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ name: 'E2E User', email, password: 'Password123!' })
      .expect(201);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.body.user.role).toBe('PATIENT');
    expect(res.body.user.patientId).toMatch(/^LC-/);
    token = res.body.accessToken as string;
  });

  it('rejects login with the wrong password', () =>
    request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password: 'wrong-password' })
      .expect(401));

  it('requires a token for /api/auth/me', () =>
    request(app.getHttpServer()).get('/api/auth/me').expect(401));

  it('returns the current user with a token', () =>
    request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((r) => expect(r.body.email).toBe(email)));

  it('forbids a patient from admin routes (RBAC)', () =>
    request(app.getHttpServer())
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${token}`)
      .expect(403));

  it('serves public content without auth', () =>
    request(app.getHttpServer()).get('/api/departments').expect(200));

  it('rejects an invalid appointment payload (validation)', () =>
    request(app.getHttpServer())
      .post('/api/appointments')
      .send({ department: 'cardiology', doctor: 'x', date: 'nope', time: '3pm' })
      .expect(400));
});

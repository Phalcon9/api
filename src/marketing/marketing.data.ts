// Static marketing/config data (not stored in the database).
export interface Stat {
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
}

export interface Partner {
  name: string;
  detail: string;
}

export const stats: Stat[] = [
  { label: 'Specialist Doctors', value: 240, suffix: '+' },
  { label: 'Years of Excellence', value: 28 },
  { label: 'Patients Treated', value: 1.2, suffix: 'M+', decimals: 1 },
  { label: 'Patient Satisfaction', value: 98, suffix: '%' },
];

export const heroStats: Stat[] = [
  { label: 'Specialist Doctors', value: 240, suffix: '+' },
  { label: 'Years of Care', value: 28 },
  { label: 'Satisfaction', value: 98, suffix: '%' },
];

export const partners: Partner[] = [
  { name: 'JCI', detail: 'Joint Commission Intl.' },
  { name: 'ISO 9001', detail: 'Quality Certified' },
  { name: 'WHO', detail: 'Health Partner' },
  { name: 'NABH', detail: 'Accredited' },
  { name: 'HIMSS', detail: 'Stage 7 Digital' },
  { name: 'Red Cross', detail: 'Care Network' },
  { name: 'Mayo Network', detail: 'Care Affiliate' },
  { name: 'GreenHealth', detail: 'Sustainability' },
];

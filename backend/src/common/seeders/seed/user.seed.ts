import { Roles } from '@prisma/client';

// Superadmin seed ma'lumotlari .env dan o'qiladi
export const superAdminSeed = () => ({
  fullname: process.env.NAME as string,
  contact: process.env.CONTACT as string,
  email: process.env.USER_EMAIL as string,
  address: 'Toshkent Shahar',
  photo: 'null',
  role: Roles.SUPERADMIN,
});

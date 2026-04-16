import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
import { env } from '../src/config/env.js';
import { User, USER_ROLES, USER_STATUS } from '../src/models/User.js';
import { hashPassword } from '../src/utils/password.js';

const seedUsers = [
  {
    name: process.env.SEED_ADMIN_NAME ?? 'System Admin',
    email: process.env.SEED_ADMIN_EMAIL ?? 'admin@example.com',
    password: process.env.SEED_ADMIN_PASSWORD ?? 'Admin1234',
    role: USER_ROLES.ADMIN,
  },
  {
    name: process.env.SEED_MANAGER_NAME ?? 'Ops Manager',
    email: process.env.SEED_MANAGER_EMAIL ?? 'manager@example.com',
    password: process.env.SEED_MANAGER_PASSWORD ?? 'Manager123',
    role: USER_ROLES.MANAGER,
  },
  {
    name: process.env.SEED_USER_NAME ?? 'Default User',
    email: process.env.SEED_USER_EMAIL ?? 'user@example.com',
    password: process.env.SEED_USER_PASSWORD ?? 'User12345',
    role: USER_ROLES.USER,
  },
];

async function run() {
  await mongoose.connect(env.mongoUri);
  for (const seedUser of seedUsers) {
    const normalizedEmail = seedUser.email.toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      console.log(`${seedUser.role} already exists:`, normalizedEmail);
      continue;
    }
    const passwordHash = await hashPassword(seedUser.password);
    await User.create({
      name: seedUser.name,
      email: normalizedEmail,
      passwordHash,
      role: seedUser.role,
      status: USER_STATUS.ACTIVE,
    });
    console.log(`Seeded ${seedUser.role}:`, normalizedEmail);
  }
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

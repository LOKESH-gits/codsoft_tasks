/**
 * Seed script for LOKESH B — Nexus Contact Manager
 *
 * Creates a demo user and a realistic set of fictional contacts so
 * evaluators can explore the dashboard without manual data entry.
 *
 * Usage: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../server/config/database');
const User = require('../server/models/User');
const Contact = require('../server/models/Contact');

const DEMO_EMAIL = 'demo@lokeshb.dev';
const DEMO_PASSWORD = 'DemoPass123';

const demoContacts = [
  { firstName: 'Aditi', lastName: 'Sharma', email: 'aditi.sharma@example.com', phone: '+91-9876543210', company: 'Nimbus Technologies', jobTitle: 'Frontend Developer', category: 'Professional', city: 'Bengaluru', country: 'India', tags: ['react', 'ui'], favorite: true, website: 'https://nimbustech.example.com' },
  { firstName: 'Rahul', lastName: 'Verma', email: 'rahul.verma@example.com', phone: '+91-9812345678', company: 'PixelCraft Studio', jobTitle: 'UI/UX Designer', category: 'Professional', city: 'Pune', country: 'India', tags: ['design', 'figma'] },
  { firstName: 'Dr. Meena', lastName: 'Nair', email: 'meena.nair@example.edu', phone: '+91-9900112233', company: 'Pondicherry University', jobTitle: 'Faculty — Computer Science', category: 'Professional', city: 'Puducherry', country: 'India', tags: ['mentor', 'faculty'], favorite: true },
  { firstName: 'Karthik', lastName: 'Iyer', email: 'karthik.iyer@example.com', phone: '+91-9845098450', company: 'BrightLoop Solutions', jobTitle: 'Backend Engineer', category: 'Professional', city: 'Chennai', country: 'India', tags: ['nodejs', 'api'] },
  { firstName: 'Sneha', lastName: 'Kapoor', email: 'sneha.kapoor@example.com', phone: '+91-9823456789', company: 'Vertex Client Co.', jobTitle: 'Account Manager', category: 'Client', city: 'Mumbai', country: 'India', tags: ['client', 'priority'], favorite: true },
  { firstName: 'Arjun', lastName: 'Menon', email: 'arjun.menon@example.com', phone: '+91-9788776655', company: '', jobTitle: '', category: 'Friends', city: 'Kochi', country: 'India', tags: ['college', 'friend'] },
  { firstName: 'Priya', lastName: 'Das', email: 'priya.das@example.com', phone: '+91-9765432109', company: '', jobTitle: '', category: 'Family', city: 'Kolkata', country: 'India', tags: ['family'] },
  { firstName: 'Vikram', lastName: 'Rao', email: 'vikram.rao@example.com', phone: '+91-9711223344', company: 'Skyline Business Group', jobTitle: 'Operations Head', category: 'Business', city: 'Hyderabad', country: 'India', tags: ['partner', 'business'] },
  { firstName: 'Neha', lastName: 'Joshi', email: 'neha.joshi@example.com', phone: '+91-9654321098', company: 'Skyline Business Group', jobTitle: 'Finance Lead', category: 'Business', city: 'Hyderabad', country: 'India', tags: ['finance'] },
  { firstName: 'Farhan', lastName: 'Sheikh', email: 'farhan.sheikh@example.com', phone: '+91-9543210987', company: 'Quantum Devs', jobTitle: 'Full-Stack Developer', category: 'Professional', city: 'Delhi', country: 'India', tags: ['mern', 'freelance'], archived: true },
  { firstName: 'Divya', lastName: 'Pillai', email: 'divya.pillai@example.com', phone: '+91-9432109876', company: '', jobTitle: '', category: 'Personal', city: 'Trivandrum', country: 'India', tags: ['personal'] },
  { firstName: 'Rohit', lastName: 'Gupta', email: 'rohit.gupta@example.com', phone: '+91-9321098765', company: 'Nova Client Partners', jobTitle: 'Procurement Lead', category: 'Client', city: 'Jaipur', country: 'India', tags: ['client'] },
];

const run = async () => {
  try {
    await connectDB();
    console.log('[seed] Connected to database.');

    let user = await User.findOne({ email: DEMO_EMAIL });
    if (!user) {
      user = await User.create({ name: 'Lokesh B', email: DEMO_EMAIL, password: DEMO_PASSWORD });
      console.log(`[seed] Created demo user: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
    } else {
      console.log(`[seed] Demo user already exists: ${DEMO_EMAIL}`);
    }

    await Contact.deleteMany({ userId: user._id });
    console.log('[seed] Cleared existing demo contacts for this user.');

    const contactsToInsert = demoContacts.map((c) => ({ ...c, userId: user._id }));
    await Contact.insertMany(contactsToInsert);
    console.log(`[seed] Inserted ${contactsToInsert.length} demo contacts.`);

    console.log('\n[seed] Done. Log in with:');
    console.log(`        email:    ${DEMO_EMAIL}`);
    console.log(`        password: ${DEMO_PASSWORD}`);
  } catch (err) {
    console.error('[seed] Failed:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

run();

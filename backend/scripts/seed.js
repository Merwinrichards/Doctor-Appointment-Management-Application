const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import models
const User = require('../models/User');
const Appointment = require('../models/Appointment');

// Sample data
const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
    contact: '1234567890',
    status: 'active'
  },
  {
    name: 'Dr. John Smith',
    email: 'doctor@example.com',
    password: 'doctor123',
    role: 'doctor',
    contact: '9876543210',
    specialization: 'Cardiology',
    consultationFee: 500,
    status: 'active',
    availableSlots: [
      { day: 'Monday', startTime: '09:00', endTime: '17:00' },
      { day: 'Tuesday', startTime: '09:00', endTime: '17:00' },
      { day: 'Wednesday', startTime: '09:00', endTime: '17:00' },
      { day: 'Thursday', startTime: '09:00', endTime: '17:00' },
      { day: 'Friday', startTime: '09:00', endTime: '17:00' }
    ],
    address: {
      street: '123 Medical Center',
      city: 'New York',
      state: 'NY',
      zipCode: '10001'
    },
    experience: 10,
    qualifications: ['MD', 'Cardiology Fellowship'],
    bio: 'Experienced cardiologist with 10 years of practice.'
  },
  {
    name: 'Dr. Sarah Johnson',
    email: 'sarah@example.com',
    password: 'doctor123',
    role: 'doctor',
    contact: '8765432109',
    specialization: 'Dermatology',
    consultationFee: 400,
    status: 'active',
    availableSlots: [
      { day: 'Monday', startTime: '10:00', endTime: '18:00' },
      { day: 'Wednesday', startTime: '10:00', endTime: '18:00' },
      { day: 'Friday', startTime: '10:00', endTime: '18:00' },
      { day: 'Saturday', startTime: '09:00', endTime: '15:00' }
    ],
    address: {
      street: '456 Health Plaza',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90210'
    },
    experience: 8,
    qualifications: ['MD', 'Dermatology Residency'],
    bio: 'Board-certified dermatologist specializing in skin conditions.'
  },
  {
    name: 'Dr. Michael Brown',
    email: 'michael@example.com',
    password: 'doctor123',
    role: 'doctor',
    contact: '7654321098',
    specialization: 'Pediatrics',
    consultationFee: 350,
    status: 'active',
    availableSlots: [
      { day: 'Tuesday', startTime: '08:00', endTime: '16:00' },
      { day: 'Thursday', startTime: '08:00', endTime: '16:00' },
      { day: 'Saturday', startTime: '09:00', endTime: '13:00' }
    ],
    address: {
      street: '789 Children Hospital',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60601'
    },
    experience: 12,
    qualifications: ['MD', 'Pediatrics Fellowship'],
    bio: 'Pediatrician with extensive experience in child healthcare.'
  },
  {
    name: 'Alice Wilson',
    email: 'patient@example.com',
    password: 'patient123',
    role: 'patient',
    contact: '6543210987',
    status: 'active',
    address: {
      street: '321 Main Street',
      city: 'New York',
      state: 'NY',
      zipCode: '10002'
    }
  },
  {
    name: 'Bob Davis',
    email: 'bob@example.com',
    password: 'patient123',
    role: 'patient',
    contact: '5432109876',
    status: 'active',
    address: {
      street: '654 Oak Avenue',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90211'
    }
  },
  {
    name: 'Carol Miller',
    email: 'carol@example.com',
    password: 'patient123',
    role: 'patient',
    contact: '4321098765',
    status: 'active',
    address: {
      street: '987 Pine Street',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60602'
    }
  }
];

const sampleAppointments = [
  {
    patientId: null, // Will be set to Alice's ID
    doctorId: null, // Will be set to Dr. John's ID
    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    time: '10:00',
    reason: 'Regular checkup and heart examination',
    status: 'approved',
    consultationFee: 500
  },
  {
    patientId: null, // Will be set to Bob's ID
    doctorId: null, // Will be set to Dr. Sarah's ID
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    time: '14:00',
    reason: 'Skin rash and allergy consultation',
    status: 'pending',
    consultationFee: 400
  },
  {
    patientId: null, // Will be set to Carol's ID
    doctorId: null, // Will be set to Dr. Michael's ID
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
    time: '11:00',
    reason: 'Child vaccination and health check',
    status: 'approved',
    consultationFee: 350
  }
];

// Seed function
const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/doctor-appointment-app');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Appointment.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const createdUsers = await User.insertMany(sampleUsers);
    console.log(`Created ${createdUsers.length} users`);

    // Get user IDs for appointments
    const admin = createdUsers.find(user => user.role === 'admin');
    const doctor1 = createdUsers.find(user => user.email === 'doctor@example.com');
    const doctor2 = createdUsers.find(user => user.email === 'sarah@example.com');
    const doctor3 = createdUsers.find(user => user.email === 'michael@example.com');
    const patient1 = createdUsers.find(user => user.email === 'patient@example.com');
    const patient2 = createdUsers.find(user => user.email === 'bob@example.com');
    const patient3 = createdUsers.find(user => user.email === 'carol@example.com');

    // Update appointment data with actual user IDs
    sampleAppointments[0].patientId = patient1._id;
    sampleAppointments[0].doctorId = doctor1._id;
    sampleAppointments[1].patientId = patient2._id;
    sampleAppointments[1].doctorId = doctor2._id;
    sampleAppointments[2].patientId = patient3._id;
    sampleAppointments[2].doctorId = doctor3._id;

    // Create appointments
    const createdAppointments = await Appointment.insertMany(sampleAppointments);
    console.log(`Created ${createdAppointments.length} appointments`);

    console.log('\n=== SEED DATA SUMMARY ===');
    console.log('Admin:', admin.email, '(password: admin123)');
    console.log('Doctors:');
    console.log('  -', doctor1.email, '(password: doctor123)');
    console.log('  -', doctor2.email, '(password: doctor123)');
    console.log('  -', doctor3.email, '(password: doctor123)');
    console.log('Patients:');
    console.log('  -', patient1.email, '(password: patient123)');
    console.log('  -', patient2.email, '(password: patient123)');
    console.log('  -', patient3.email, '(password: patient123)');
    console.log('\nAppointments created:', createdAppointments.length);

    console.log('\nDatabase seeded successfully!');
    process.exit(0);

  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run seed function
seedDatabase();


/**
 * ============================================================
 * EventSphere — Complete Database Seed Script
 * ============================================================
 * Run:  node backend/scripts/seed.js
 * ============================================================
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ─── Models ──────────────────────────────────────────────────
const User         = require('../models/User');
const Event        = require('../models/Event');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');

// ─── Helpers ─────────────────────────────────────────────────
const hash = (pw) => bcrypt.hash(pw, 12);

const future = (days, hours = 10) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hours, 0, 0, 0);
  return d;
};
const past = (days, hours = 14) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hours, 0, 0, 0);
  return d;
};

// ─── Main ────────────────────────────────────────────────────
async function seed() {
  try {
    console.log('🔌 Connecting to MongoDB…');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected:', mongoose.connection.host);

    // ── Wipe existing data ──────────────────────────────────
    console.log('\n🗑  Clearing existing data…');
    await Promise.all([
      User.deleteMany({}),
      Event.deleteMany({}),
      Registration.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    console.log('   Done.');

    // ── Users ───────────────────────────────────────────────
    console.log('\n👥 Seeding users…');

    const [pw1, pw2] = await Promise.all([hash('demo123'), hash('demo123')]);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@demo.com',
      password: pw1,
      role: 'admin',
      department: 'Administration',
      isActive: true,
    });

    const [org1, org2] = await User.insertMany([
      {
        name: 'Priya Sharma',
        email: 'organizer@demo.com',
        password: pw1,
        role: 'organizer',
        department: 'Computer Science',
        isActive: true,
      },
      {
        name: 'Rahul Verma',
        email: 'organizer2@demo.com',
        password: pw2,
        role: 'organizer',
        department: 'Electronics',
        isActive: true,
      },
    ]);

    const students = await User.insertMany([
      { name: 'Arjun Mehta',    email: 'student@demo.com',   password: pw1, role: 'student', department: 'CSE',  year: '3rd Year', isActive: true },
      { name: 'Sneha Reddy',    email: 'student2@demo.com',  password: pw2, role: 'student', department: 'ECE',  year: '2nd Year', isActive: true },
      { name: 'Vikram Singh',   email: 'student3@demo.com',  password: pw1, role: 'student', department: 'MECH', year: '4th Year', isActive: true },
      { name: 'Ananya Joshi',   email: 'student4@demo.com',  password: pw2, role: 'student', department: 'CIVIL',year: '1st Year', isActive: true },
      { name: 'Rohan Pillai',   email: 'student5@demo.com',  password: pw1, role: 'student', department: 'CSE',  year: '2nd Year', isActive: true },
    ]);

    console.log(`   ✔ ${1 + 2 + students.length} users created`);

    // ── Events ──────────────────────────────────────────────
    console.log('\n📅 Seeding events…');

    const events = await Event.insertMany([
      // ── org1 events ────────────────────────────────────────
      {
        title: 'National Hackathon 2025',
        description: `Join us for a 24-hour coding marathon where teams compete to build innovative solutions for real-world problems!\n\nThis year's theme is **Sustainable Technology**. Teams of 2-4 will have access to cloud credits, mentors from top tech companies, and free food throughout the event.\n\nPrevious winners have gone on to found startups funded by top VCs. Don't miss this opportunity!`,
        category: 'hackathon',
        date: future(10, 9),
        endDate: future(11, 9),
        venue: 'Main Auditorium, Block A',
        capacity: 200,
        registeredCount: 147,
        organizerId: org1._id,
        status: 'published',
        tags: ['coding', 'innovation', 'sustainability', 'teamwork'],
        prizes: '🥇 First Prize: ₹50,000 + Cloud Credits\n🥈 Second Prize: ₹25,000\n🥉 Third Prize: ₹10,000\n🎖 Best Newcomer: ₹5,000',
        fees: 0,
        registrationDeadline: future(8),
        formFields: [
          { id: 'team_name', type: 'text',   label: 'Team Name',   placeholder: 'e.g. ByteBuilders', required: true },
          { id: 'team_size', type: 'select', label: 'Team Size',   required: true, options: ['2 members', '3 members', '4 members'] },
          { id: 'track',     type: 'radio',  label: 'Choose Track', required: true, options: ['Web Development', 'AI/ML', 'IoT', 'Open Innovation'] },
          { id: 'experience',type: 'select', label: 'Experience Level', required: false, options: ['Beginner', 'Intermediate', 'Advanced'] },
          { id: 'github',    type: 'text',   label: 'GitHub Profile URL', placeholder: 'https://github.com/username', required: false },
        ],
      },
      {
        title: 'Tech Symposium 2025',
        description: `A one-day symposium featuring keynote talks from industry leaders at Google, Microsoft, and ISRO.\n\nTopics include:\n• Generative AI in Production\n• Quantum Computing 101\n• Building Scalable Systems\n• Open Source Career Paths\n\nNetworking lunch and certificate of participation included.`,
        category: 'seminar',
        date: future(5, 10),
        endDate: future(5, 17),
        venue: 'Seminar Hall 2, Academic Block',
        capacity: 300,
        registeredCount: 212,
        organizerId: org1._id,
        status: 'published',
        tags: ['technology', 'AI', 'networking', 'industry'],
        prizes: '',
        fees: 0,
        registrationDeadline: future(4),
        formFields: [
          { id: 'tshirt', type: 'select', label: 'T-Shirt Size', required: true, options: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
          { id: 'diet',   type: 'radio',  label: 'Dietary Preference', required: true, options: ['Vegetarian', 'Non-Vegetarian', 'Vegan'] },
          { id: 'session',type: 'checkbox', label: 'Sessions you plan to attend', required: false, options: ['AI/ML Track', 'Cloud Track', 'Open Source Talk', 'Panel Discussion'] },
        ],
      },
      {
        title: 'React & Next.js Workshop',
        description: `Hands-on full-day workshop for building modern web apps with React 18 and Next.js 14.\n\nYou will learn:\n✅ Component architecture & hooks\n✅ Server-side rendering & static generation\n✅ App Router & Server Components\n✅ Deploying to Vercel\n\nLaptop required. Basic JavaScript knowledge assumed.`,
        category: 'workshop',
        date: future(3, 9),
        endDate: future(3, 17),
        venue: 'Computer Lab 3, IT Block',
        capacity: 40,
        registeredCount: 38,
        organizerId: org1._id,
        status: 'published',
        tags: ['react', 'nextjs', 'web', 'hands-on'],
        prizes: '',
        fees: 100,
        registrationDeadline: future(2),
        formFields: [
          { id: 'laptop', type: 'radio',    label: 'Do you have a laptop?', required: true, options: ['Yes, I will bring it', 'No, I need one provided'] },
          { id: 'js_level', type: 'select', label: 'JavaScript Level', required: true, options: ['Beginner', 'Intermediate', 'Advanced'] },
          { id: 'prev_react', type: 'radio',label: 'Have you used React before?', required: true, options: ['Never', 'A little', 'Regularly'] },
        ],
      },
      {
        title: 'Annual Cultural Fest — Utsav 2025',
        description: `The biggest cultural event of the year is back! Utsav 2025 brings together music, dance, art, and drama performances from students across all departments.\n\nEvents include:\n🎵 Battle of Bands\n💃 Dance Competition\n🎭 Drama Competition\n🎨 Art Exhibition\n🎤 Stand-up Comedy Night\n\nOpen to all students. Prizes worth ₹2 lakhs!`,
        category: 'cultural',
        date: future(20, 17),
        endDate: future(22, 22),
        venue: 'Open Air Amphitheatre',
        capacity: 1000,
        registeredCount: 423,
        organizerId: org1._id,
        status: 'published',
        tags: ['cultural', 'music', 'dance', 'drama', 'art'],
        prizes: '🏆 Overall Champion: ₹50,000\n🎵 Best Band: ₹20,000\n💃 Best Dance: ₹15,000\n🎭 Best Drama: ₹15,000',
        fees: 0,
        registrationDeadline: future(18),
        formFields: [
          { id: 'participation', type: 'checkbox', label: 'Events you want to participate in', required: true, options: ['Battle of Bands', 'Dance Competition', 'Drama', 'Stand-up Comedy', 'Art Exhibition', 'Just Attending'] },
          { id: 'college_id', type: 'text', label: 'College ID Number', placeholder: 'e.g. CS21B042', required: true },
        ],
      },

      // ── org2 events ────────────────────────────────────────
      {
        title: 'Inter-College Cricket Tournament',
        description: `Annual inter-college cricket tournament featuring teams from 12+ colleges across the state.\n\nFormat: T20 matches, knockout rounds\nVenue: College Cricket Ground\nDuration: 3 days\n\nTeams of 15 players. All equipment provided. Refreshments included.`,
        category: 'sports',
        date: future(14, 8),
        endDate: future(16, 18),
        venue: 'College Cricket Ground',
        capacity: 180,
        registeredCount: 90,
        organizerId: org2._id,
        status: 'published',
        tags: ['cricket', 'sports', 'tournament', 'inter-college'],
        prizes: '🏆 Winner: ₹30,000 + Trophy\n🥈 Runner-up: ₹15,000\n🌟 Best Player: ₹5,000',
        fees: 500,
        registrationDeadline: future(12),
        formFields: [
          { id: 'position',   type: 'select', label: 'Preferred Playing Position', required: true, options: ['Batsman', 'Bowler', 'All-rounder', 'Wicket-keeper'] },
          { id: 'experience', type: 'select', label: 'Years of Experience', required: true, options: ['Less than 1 year', '1-3 years', '3-5 years', '5+ years'] },
          { id: 'jersey_no',  type: 'number', label: 'Preferred Jersey Number', placeholder: '1-99', required: false },
        ],
      },
      {
        title: 'Machine Learning Bootcamp',
        description: `Intensive 2-day bootcamp on practical Machine Learning using Python, scikit-learn, and TensorFlow.\n\nDay 1: Data preprocessing, EDA, classical ML algorithms\nDay 2: Neural networks, CNNs, model deployment\n\nIncludes hands-on lab sessions, project assignments, and LinkedIn-worthy certificate.`,
        category: 'workshop',
        date: future(7, 9),
        endDate: future(8, 18),
        venue: 'Data Science Lab, Research Block',
        capacity: 50,
        registeredCount: 50,   // FULL
        organizerId: org2._id,
        status: 'published',
        tags: ['ml', 'python', 'tensorflow', 'ai', 'bootcamp'],
        prizes: '',
        fees: 299,
        registrationDeadline: future(5),
        formFields: [
          { id: 'python_level', type: 'select', label: 'Python Proficiency', required: true, options: ['None', 'Basic', 'Intermediate', 'Advanced'] },
          { id: 'math_level',   type: 'select', label: 'Math/Stats Background', required: true, options: ['None', 'High School', 'Undergraduate', 'Graduate'] },
          { id: 'goal',         type: 'textarea', label: 'What do you hope to learn?', placeholder: 'Brief description...', required: false },
        ],
      },

      // ── past events ────────────────────────────────────────
      {
        title: 'Python for Beginners Workshop',
        description: 'An introductory workshop on Python programming for first-year students.',
        category: 'workshop',
        date: past(5, 10),
        endDate: past(5, 16),
        venue: 'Lab Block 1, Room 101',
        capacity: 60,
        registeredCount: 55,
        organizerId: org1._id,
        status: 'completed',
        tags: ['python', 'beginners', 'coding'],
        prizes: '',
        fees: 0,
        formFields: [],
      },
      {
        title: 'E-Sports Tournament — Valorant',
        description: 'Campus-wide Valorant tournament. Top 8 teams compete in a bracket format.',
        category: 'sports',
        date: past(10, 14),
        endDate: past(10, 22),
        venue: 'Gaming Arena, Student Center',
        capacity: 80,
        registeredCount: 80,
        organizerId: org2._id,
        status: 'completed',
        tags: ['gaming', 'esports', 'valorant'],
        prizes: '🥇 ₹15,000  🥈 ₹8,000  🥉 ₹3,000',
        fees: 200,
        formFields: [
          { id: 'riot_id', type: 'text', label: 'Riot ID (username#tag)', required: true },
          { id: 'rank',    type: 'select', label: 'Current Rank', required: true, options: ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Immortal', 'Radiant'] },
        ],
      },
    ]);

    console.log(`   ✔ ${events.length} events created`);

    // ── Registrations ───────────────────────────────────────
    console.log('\n📝 Seeding registrations…');

    const hackathon    = events[0];
    const symposium    = events[1];
    const reactWS      = events[2];
    const culturalFest = events[3];
    const cricket      = events[4];
    const mlBootcamp   = events[5];
    const pythonWS     = events[6]; // past
    const esports      = events[7]; // past

    const [s1, s2, s3, s4, s5] = students;

    const registrations = await Registration.insertMany([
      // student1 (Arjun) — registered for hackathon, symposium, pythonWS (past)
      { eventId: hackathon._id,    studentId: s1._id, status: 'confirmed', responses: { team_name: 'ByteForce', team_size: '3 members', track: 'AI/ML', experience: 'Intermediate', github: 'https://github.com/arjun' } },
      { eventId: symposium._id,    studentId: s1._id, status: 'confirmed', responses: { tshirt: 'L', diet: 'Vegetarian', session: ['AI/ML Track', 'Cloud Track'] } },
      { eventId: pythonWS._id,     studentId: s1._id, status: 'confirmed', responses: {} },

      // student2 (Sneha) — registered for symposium, culturalFest, reactWS
      { eventId: symposium._id,    studentId: s2._id, status: 'confirmed', responses: { tshirt: 'S', diet: 'Vegan', session: ['Open Source Talk'] } },
      { eventId: culturalFest._id, studentId: s2._id, status: 'confirmed', responses: { participation: ['Dance Competition'], college_id: 'EC22B019' } },
      { eventId: reactWS._id,      studentId: s2._id, status: 'confirmed', responses: { laptop: 'Yes, I will bring it', js_level: 'Intermediate', prev_react: 'A little' } },

      // student3 (Vikram) — cricket, esports (past)
      { eventId: cricket._id,      studentId: s3._id, status: 'confirmed', responses: { position: 'Batsman', experience: '3-5 years', jersey_no: '7' } },
      { eventId: esports._id,      studentId: s3._id, status: 'confirmed', responses: { riot_id: 'Vikram#9999', rank: 'Gold' } },

      // student4 (Ananya) — hackathon, culturalFest
      { eventId: hackathon._id,    studentId: s4._id, status: 'confirmed', responses: { team_name: 'InnovatHER', team_size: '4 members', track: 'Open Innovation', experience: 'Beginner' } },
      { eventId: culturalFest._id, studentId: s4._id, status: 'confirmed', responses: { participation: ['Drama', 'Stand-up Comedy'], college_id: 'CV24A001' } },

      // student5 (Rohan) — mlBootcamp (full event), symposium
      { eventId: mlBootcamp._id,   studentId: s5._id, status: 'confirmed', responses: { python_level: 'Intermediate', math_level: 'Undergraduate', goal: 'Learn to build ML models for my final year project.' } },
      { eventId: symposium._id,    studentId: s5._id, status: 'confirmed', responses: { tshirt: 'M', diet: 'Non-Vegetarian', session: ['AI/ML Track', 'Panel Discussion'] } },
    ]);

    console.log(`   ✔ ${registrations.length} registrations created`);

    // ── Notifications ───────────────────────────────────────
    console.log('\n🔔 Seeding notifications…');

    await Notification.insertMany([
      {
        title: 'Registration Confirmed — National Hackathon 2025',
        message: 'You have successfully registered for National Hackathon 2025. Event starts in 10 days at Main Auditorium. Good luck!',
        type: 'registration_confirmed',
        eventId: hackathon._id,
        recipients: [{ userId: s1._id, read: false }, { userId: s4._id, read: false }],
        createdBy: org1._id,
      },
      {
        title: '⚠️ Venue Update — Tech Symposium 2025',
        message: 'Important: The venue for Tech Symposium has been changed to Seminar Hall 2 (Academic Block). Please note the new location.',
        type: 'event_update',
        eventId: symposium._id,
        recipients: [
          { userId: s1._id, read: true  },
          { userId: s2._id, read: false },
          { userId: s5._id, read: false },
        ],
        createdBy: org1._id,
      },
      {
        title: '⏰ Reminder — React Workshop Tomorrow',
        message: 'Your React & Next.js Workshop is tomorrow at 9 AM in Computer Lab 3. Please bring your laptop fully charged.',
        type: 'event_reminder',
        eventId: reactWS._id,
        recipients: [{ userId: s2._id, read: false }],
        createdBy: org1._id,
      },
      {
        title: 'Registration Confirmed — Tech Symposium 2025',
        message: 'You are registered for Tech Symposium 2025. Keynote speakers from Google, Microsoft & ISRO. See you there!',
        type: 'registration_confirmed',
        eventId: symposium._id,
        recipients: [
          { userId: s1._id, read: true  },
          { userId: s2._id, read: true  },
          { userId: s5._id, read: false },
        ],
        createdBy: org1._id,
      },
    ]);

    console.log(`   ✔ 4 notifications created`);

    // ── Summary ─────────────────────────────────────────────
    console.log('\n' + '═'.repeat(55));
    console.log('🎉  DATABASE SEEDED SUCCESSFULLY');
    console.log('═'.repeat(55));
    console.log('\n📋  Demo Accounts (all passwords: demo123)\n');
    console.log('  Role       Email                   Password');
    console.log('  ─────────  ──────────────────────  ────────');
    console.log('  Admin      admin@demo.com           demo123');
    console.log('  Organizer  organizer@demo.com       demo123');
    console.log('  Organizer  organizer2@demo.com      demo123');
    console.log('  Student    student@demo.com         demo123');
    console.log('  Student    student2@demo.com        demo123');
    console.log('  Student    student3@demo.com        demo123');
    console.log('\n📊  Data Created:');
    console.log(`  Users:         ${1 + 2 + students.length}`);
    console.log(`  Events:        ${events.length}  (6 upcoming, 2 past)`);
    console.log(`  Registrations: ${registrations.length}`);
    console.log(`  Notifications: 4`);
    console.log('\n🚀  Start the app:');
    console.log('  cd backend  && npm run dev');
    console.log('  cd frontend && npm start\n');

  } catch (err) {
    console.error('\n❌ Seed failed:', err.message);
    if (err.code === 'ECONNREFUSED') {
      console.error('   → Is MongoDB running? Start it with: mongod --dbpath /data/db');
    }
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

seed();

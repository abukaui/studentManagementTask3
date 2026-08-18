import pkg from 'pg';
import dotenv from 'dotenv';
import { randomUUID } from 'crypto';
import bcrypt from 'bcryptjs';

dotenv.config();

const { Pool } = pkg;

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'studentmanagment',
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
});

const generateId = () => randomUUID();

const seedInitialData = async () => {
  const userCount = await pool.query('SELECT COUNT(*) FROM users');
  if (Number(userCount.rows[0].count) === 0) {
    const adminId = generateId();
    const studentUserId = generateId();
    const studentProfileId = generateId();

    const adminHashed = await bcrypt.hash('admin123', 10);
    const studentHashed = await bcrypt.hash('student123', 10);

    await pool.query(
      'INSERT INTO users (id, name, email, password, role, student_id) VALUES ($1, $2, $3, $4, $5, $6), ($7, $8, $9, $10, $11, $12)',
      [
        adminId,
        'Admin User',
        'admin@school.local',
        adminHashed,
        'admin',
        null,
        studentUserId,
        'Jane Doe',
        'jane.doe@student.local',
        studentHashed,
        'student',
        'S1001',
      ],
    );

    await pool.query(
      'INSERT INTO students (id, user_id, student_id, first_name, last_name, email, phone, address) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
      [
        studentProfileId,
        studentUserId,
        'S1001',
        'Jane',
        'Doe',
        'jane.doe@student.local',
        '+1 (555) 123-4567',
        '123 Maple Street, Springfield',
      ],
    );
  }

  const courseCount = await pool.query('SELECT COUNT(*) FROM courses');
  if (Number(courseCount.rows[0].count) === 0) {
    await pool.query(
      `INSERT INTO courses (id, code, title, description, instructor, credits, capacity)
        VALUES
        ($1, $2, $3, $4, $5, $6, $7),
        ($8, $9, $10, $11, $12, $13, $14),
        ($15, $16, $17, $18, $19, $20, $21)`,
      [
        generateId(),
        'MATH101',
        'Foundations of Mathematics',
        'A practical introduction to algebra, functions, and problem solving.',
        'Dr. Elena Martinez',
        3,
        35,
        generateId(),
        'HIST201',
        'World History and Culture',
        'Explore global civilizations and historical movements with case-based discussion.',
        'Prof. Daniel Green',
        3,
        28,
        generateId(),
        'SCI301',
        'Applied Science',
        'Hands-on science applications, lab work, and practical technical skills.',
        'Ms. Rosa Alvarez',
        4,
        20,
      ],
    );
  }
};

const tableExists = async (tableName) => {
  const result = await pool.query(
    `SELECT EXISTS (
       SELECT FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name = $1
     )`,
    [tableName],
  );
  return result.rows[0].exists;
};

const initDatabase = async () => {
  const alreadyInitialized = await tableExists('users');

  if (alreadyInitialized) {
    console.log('Database already initialized — skipping schema creation.');
    return;
  }

  console.log('No schema found — creating tables for the first time.');

  await pool.query(`
    CREATE TABLE users (
      id UUID PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      student_id TEXT UNIQUE
    )
  `);

  await pool.query(`
    CREATE TABLE students (
      id UUID PRIMARY KEY,
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      student_id TEXT UNIQUE NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      address TEXT DEFAULT ''
    )
  `);

  await pool.query(`
    CREATE TABLE courses (
      id UUID PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      instructor TEXT NOT NULL,
      credits INTEGER NOT NULL,
      capacity INTEGER NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE enrollments (
      id UUID PRIMARY KEY,
      student_id UUID REFERENCES students(id) ON DELETE CASCADE,
      course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
      UNIQUE (student_id, course_id)
    )
  `);

  await pool.query(`
    CREATE TABLE grades (
      id UUID PRIMARY KEY,
      student_id UUID REFERENCES students(id) ON DELETE CASCADE,
      course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
      letter TEXT NOT NULL,
      credit INTEGER NOT NULL,
      status TEXT NOT NULL
    )
  `);

  await seedInitialData();
};

initDatabase().catch((error) => {
  console.error('Failed to initialize database:', error);
  process.exit(1);
});

export { pool, generateId };

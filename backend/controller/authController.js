import { pool, generateId } from '../db.js'
import bcrypt from 'bcryptjs'

const mapUser = (row) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  role: row.role,
  studentId: row.student_id,
})

const buildStudentProfile = async (userId) => {
  const studentResult = await pool.query('SELECT * FROM students WHERE user_id = $1', [userId])
  if (studentResult.rows.length === 0) {
    return null
  }

  const student = studentResult.rows[0]
  const enrollmentResult = await pool.query('SELECT course_id FROM enrollments WHERE student_id = $1', [student.id])
  const gradeResult = await pool.query('SELECT course_id, letter, credit, status FROM grades WHERE student_id = $1', [student.id])

  return {
    id: student.id,
    userId: student.user_id,
    studentId: student.student_id,
    firstName: student.first_name,
    lastName: student.last_name,
    email: student.email,
    phone: student.phone,
    address: student.address,
    enrolledCourseIds: enrollmentResult.rows.map((row) => row.course_id),
    grades: gradeResult.rows,
  }
}

export const login = async (req, res) => {
  const { credential, password } = req.body

  if (!credential || !password) {
    return res.status(400).json({ success: false, message: 'Credential and password are required.' })
  }

  const userResult = await pool.query(
    'SELECT * FROM users WHERE LOWER(email) = LOWER($1) OR student_id = $1',
    [credential],
  )

  if (userResult.rows.length === 0) {
    return res.status(401).json({ success: false, message: 'Invalid login credentials.' })
  }

  const userRow = userResult.rows[0]
  // First try bcrypt comparison. If the stored password is still plain-text
  // (from older data), allow login and migrate it to a hashed password.
  let passwordMatch = false
  try {
    passwordMatch = await bcrypt.compare(password, userRow.password)
  } catch (e) {
    passwordMatch = false
  }

  if (!passwordMatch) {
    // Fallback: stored password may be plain-text. If it matches, migrate it.
    if (password === userRow.password) {
      const newHash = await bcrypt.hash(password, 10)
      await pool.query('UPDATE users SET password = $1 WHERE id = $2', [newHash, userRow.id])
      passwordMatch = true
    }
  }

  if (!passwordMatch) {
    return res.status(401).json({ success: false, message: 'Invalid login credentials.' })
  }

  const user = mapUser(userRow)
  const response = { success: true, message: 'Login successful.', user }

  if (user.role === 'student') {
    const profile = await buildStudentProfile(user.id)
    response.profile = profile
  }

  return res.json(response)
}

export const register = async (req, res) => {
  const { firstName, lastName, email, password, studentId, phone = '', address = '' } = req.body

  if (!firstName || !lastName || !email || !password || !studentId) {
    return res.status(400).json({ success: false, message: 'Missing registration fields.' })
  }

  const existingResult = await pool.query('SELECT * FROM users WHERE LOWER(email) = LOWER($1) OR student_id = $2', [email, studentId])
  if (existingResult.rows.length > 0) {
    return res.status(409).json({ success: false, message: 'Email or student ID already exists.' })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const userId = generateId()
    const studentProfileId = generateId()

    const hashed = await bcrypt.hash(password, 10)
    await client.query(
      'INSERT INTO users (id, name, email, password, role, student_id) VALUES ($1, $2, $3, $4, $5, $6)',
      [userId, `${firstName} ${lastName}`, email.toLowerCase(), hashed, 'student', studentId],
    )

    await client.query(
      'INSERT INTO students (id, user_id, student_id, first_name, last_name, email, phone, address) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
      [studentProfileId, userId, studentId, firstName, lastName, email.toLowerCase(), phone, address],
    )

    await client.query('COMMIT')

    const user = {
      id: userId,
      name: `${firstName} ${lastName}`,
      email: email.toLowerCase(),
      role: 'student',
      studentId,
    }

    const profile = {
      id: studentProfileId,
      userId,
      studentId,
      firstName,
      lastName,
      email: email.toLowerCase(),
      phone,
      address,
      enrolledCourseIds: [],
      grades: [],
    }

    return res.status(201).json({ success: true, message: 'Registration successful.', user, profile })
  } catch (error) {
    await client.query('ROLLBACK')
    console.error(error)
    return res.status(500).json({ success: false, message: 'Unable to complete registration.' })
  } finally {
    client.release()
  }s
}

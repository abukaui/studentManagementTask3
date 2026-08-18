import { pool, generateId } from '../db.js'

const buildStudentProfileByUserId = async (userId) => {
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

export const enrollStudent = async (req, res) => {
  const { userId, courseId } = req.body

  if (!userId || !courseId) {
    return res.status(400).json({ success: false, message: 'userId and courseId are required.' })
  }

  try {
    const studentResult = await pool.query('SELECT id FROM students WHERE user_id = $1', [userId])
    if (studentResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' })
    }

    const studentId = studentResult.rows[0].id
    const courseResult = await pool.query('SELECT id, capacity FROM courses WHERE id = $1', [courseId])
    if (courseResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found.' })
    }

    const duplicate = await pool.query('SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2', [studentId, courseId])
    if (duplicate.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'You are already enrolled in this course.' })
    }

    const enrollmentCount = await pool.query('SELECT COUNT(*) FROM enrollments WHERE course_id = $1', [courseId])
    if (Number(enrollmentCount.rows[0].count) >= courseResult.rows[0].capacity) {
      return res.status(400).json({ success: false, message: 'This course is full.' })
    }

    await pool.query('INSERT INTO enrollments (id, student_id, course_id) VALUES ($1, $2, $3)', [generateId(), studentId, courseId])
    const profile = await buildStudentProfileByUserId(userId)
    return res.json({ success: true, message: 'Enrollment successful.', profile })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ success: false, message: 'Unable to enroll student.' })
  }
}

export const dropStudent = async (req, res) => {
  const { userId, courseId } = req.query

  if (!userId || !courseId) {
    return res.status(400).json({ success: false, message: 'userId and courseId are required.' })
  }

  try {
    const studentResult = await pool.query('SELECT id FROM students WHERE user_id = $1', [userId])
    if (studentResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' })
    }

    const studentId = studentResult.rows[0].id
    const deleteResult = await pool.query('DELETE FROM enrollments WHERE student_id = $1 AND course_id = $2 RETURNING *', [studentId, courseId])
    if (deleteResult.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Enrollment record not found.' })
    }

    const profile = await buildStudentProfileByUserId(userId)
    return res.json({ success: true, message: 'Course dropped successfully.', profile })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ success: false, message: 'Unable to drop course.' })
  }
}

import { pool } from '../db.js'

const buildStudentProfile = async (studentRow) => {
  const enrollmentResult = await pool.query('SELECT course_id FROM enrollments WHERE student_id = $1', [studentRow.id])
  const gradeResult = await pool.query('SELECT course_id, letter, credit, status FROM grades WHERE student_id = $1', [studentRow.id])

  return {
    id: studentRow.id,
    userId: studentRow.user_id,
    studentId: studentRow.student_id,
    firstName: studentRow.first_name,
    lastName: studentRow.last_name,
    email: studentRow.email,
    phone: studentRow.phone,
    address: studentRow.address,
    enrolledCourseIds: enrollmentResult.rows.map((row) => row.course_id),
    grades: gradeResult.rows,
  }
}

export const getStudents = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM students ORDER BY last_name, first_name')
    const students = await Promise.all(result.rows.map((row) => buildStudentProfile(row)))
    return res.json(students)
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: 'Unable to fetch students' })
  }
}

export const getStudentByUserId = async (req, res) => {
  try {
    const { userId } = req.params
    const result = await pool.query('SELECT * FROM students WHERE user_id = $1', [userId])
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student profile not found' })
    }
    const profile = await buildStudentProfile(result.rows[0])
    return res.json(profile)
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: 'Unable to fetch student profile' })
  }
}

export const updateStudentProfile = async (req, res) => {
  try {
    const { userId } = req.params
    const { firstName, lastName, email, phone, address } = req.body

    const studentResult = await pool.query('SELECT * FROM students WHERE user_id = $1', [userId])
    if (studentResult.rows.length === 0) {
      return res.status(404).json({ error: 'Student profile not found' })
    }

    const studentRow = studentResult.rows[0]
    const userUpdates = []
    const userParams = []
    let userQuery = 'UPDATE users SET '

    if (firstName || lastName) {
      userUpdates.push('name = $' + (userParams.length + 1))
      userParams.push(`${firstName ?? studentRow.first_name} ${lastName ?? studentRow.last_name}`)
    }
    if (email) {
      userUpdates.push('email = $' + (userParams.length + 1))
      userParams.push(email.toLowerCase())
    }

    if (userUpdates.length > 0) {
      userQuery += `${userUpdates.join(', ')} WHERE id = $${userParams.length + 1}`
      userParams.push(studentRow.user_id)
      await pool.query(userQuery, userParams)
    }

    const updatedResult = await pool.query(
      'UPDATE students SET first_name = COALESCE($1, first_name), last_name = COALESCE($2, last_name), email = COALESCE($3, email), phone = COALESCE($4, phone), address = COALESCE($5, address) WHERE user_id = $6 RETURNING *',
      [firstName, lastName, email?.toLowerCase(), phone, address, userId],
    )

    const profile = await buildStudentProfile(updatedResult.rows[0])
    return res.json(profile)
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: 'Unable to update student profile' })
  }
}

export const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params
    const studentResult = await pool.query('SELECT user_id FROM students WHERE id = $1', [id])
    if (studentResult.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' })
    }

    await pool.query('DELETE FROM users WHERE id = $1', [studentResult.rows[0].user_id])
    return res.json({ message: 'Student deleted' })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: 'Unable to delete student' })
  }
}

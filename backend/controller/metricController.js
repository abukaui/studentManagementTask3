import { pool } from '../db.js'

export const getMetrics = async (req, res) => {
  try {
    const [studentCount, courseCount, enrollmentCount] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM students'),
      pool.query('SELECT COUNT(*) FROM courses'),
      pool.query('SELECT COUNT(*) FROM enrollments'),
    ])

    res.json({
      totalStudents: Number(studentCount.rows[0].count),
      totalCourses: Number(courseCount.rows[0].count),
      activeEnrollments: Number(enrollmentCount.rows[0].count),
      pendingApprovals: 0,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Unable to load metrics' })
  }
}

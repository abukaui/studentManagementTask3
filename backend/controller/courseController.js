import { pool, generateId } from '../db.js'

export const getCourses = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM courses ORDER BY title')
    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Unable to fetch courses' })
  }
}

export const getCourseById = async (req, res) => {
  try {
    const { id } = req.params
    const result = await pool.query('SELECT * FROM courses WHERE id = $1', [id])
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' })
    }
    res.json(result.rows[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Unable to fetch course' })
  }
}

export const createCourse = async (req, res) => {
  try {
    const { code, title, description, instructor, credits, capacity } = req.body
    if (!code || !title || !description || !instructor || !credits || !capacity) {
      return res.status(400).json({ error: 'Missing course fields' })
    }

    const courseId = generateId()
    const result = await pool.query(
      'INSERT INTO courses (id, code, title, description, instructor, credits, capacity) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [courseId, code, title, description, instructor, credits, capacity],
    )
    res.status(201).json(result.rows[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Unable to create course' })
  }
}

export const updateCourse = async (req, res) => {
  try {
    const { id } = req.params
    const { code, title, description, instructor, credits, capacity } = req.body
    const result = await pool.query(
      'UPDATE courses SET code = COALESCE($1, code), title = COALESCE($2, title), description = COALESCE($3, description), instructor = COALESCE($4, instructor), credits = COALESCE($5, credits), capacity = COALESCE($6, capacity) WHERE id = $7 RETURNING *',
      [code, title, description, instructor, credits, capacity, id],
    )
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' })
    }
    res.json(result.rows[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Unable to update course' })
  }
}

export const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params
    const result = await pool.query('DELETE FROM courses WHERE id = $1 RETURNING *', [id])
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' })
    }
    res.json({ message: 'Course deleted' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Unable to delete course' })
  }
}

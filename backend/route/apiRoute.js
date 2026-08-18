import express from 'express'
import { login, register } from '../controller/authController.js'
import { getCourses, getCourseById, createCourse, updateCourse, deleteCourse } from '../controller/courseController.js'
import { enrollStudent, dropStudent } from '../controller/enrollmentController.js'
import { getMetrics } from '../controller/metricController.js'
import {
  getStudents,
  getStudentByUserId,
  updateStudentProfile,
  deleteStudent,
} from '../controller/studentController.js'

const router = express.Router()

router.post('/auth/login', login)
router.post('/auth/register', register)

router.get('/students', getStudents)
router.get('/students/user/:userId', getStudentByUserId)
router.put('/students/user/:userId', updateStudentProfile)
router.delete('/students/:id', deleteStudent)

router.get('/courses', getCourses)
router.get('/courses/:id', getCourseById)
router.post('/courses', createCourse)
router.put('/courses/:id', updateCourse)
router.delete('/courses/:id', deleteCourse)

router.post('/enrollments', enrollStudent)
router.delete('/enrollments', dropStudent)

router.get('/metrics', getMetrics)

export default router

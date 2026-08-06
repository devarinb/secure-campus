import express from 'express'
import { protect, requireAdmin } from '../../middlewares/auth'
import { getUsers, approveUser } from '../../controllers/user-controller'

const userRouter = express.Router()

userRouter.get('/', protect, requireAdmin, getUsers)

userRouter.patch('/:id/approve', protect, requireAdmin, approveUser)

export default userRouter

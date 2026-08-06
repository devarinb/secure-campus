import express from 'express'
import { protect, requireAdmin } from '../../middlewares/auth'
import { validateParams, validateQuery } from '../../middlewares/validate'
import { approveUserParamsSchema, paginationSchema } from '../../lib/validation/schemas'
import { getUsers, approveUser } from '../../controllers/user-controller'

const userRouter = express.Router()

userRouter.get('/', protect, requireAdmin, validateQuery(paginationSchema), getUsers)

userRouter.patch('/:id/approve', protect, requireAdmin, validateParams(approveUserParamsSchema), approveUser)

export default userRouter

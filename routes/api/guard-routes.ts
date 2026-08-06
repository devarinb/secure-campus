import express from 'express'
import { protect, requireAdmin } from '../../middlewares/auth'
import { validate, validateQuery } from '../../middlewares/validate'
import { assignPatrolSchema, paginationSchema } from '../../lib/validation/schemas'
import { getGuards, assignGuard, listPatrols } from '../../controllers/guard-controller'

const guardRouter = express.Router()

guardRouter.get('/', protect, requireAdmin, validateQuery(paginationSchema), getGuards)
guardRouter.get('/patrols', protect, requireAdmin, validateQuery(paginationSchema), listPatrols)

guardRouter.post('/assign-post', protect, requireAdmin, validate(assignPatrolSchema), assignGuard)

export default guardRouter

import express from 'express'
import { protect, requireAdmin } from '../../middlewares/auth'
import { validate, validateQuery } from '../../middlewares/validate'
import { createVisitorSchema, paginationSchema } from '../../lib/validation/schemas'
import {
	addToVisitorLog,
	getVisitors
} from '../../controllers/visitor-controller'

const visitorRouter = express.Router()

// The log itself is admin-only…
visitorRouter.get('/', protect, requireAdmin, validateQuery(paginationSchema), getVisitors)

// …but anyone (including unauthenticated guests) can record their own visit.
visitorRouter.post('/new-visitor', validate(createVisitorSchema), addToVisitorLog)

export default visitorRouter

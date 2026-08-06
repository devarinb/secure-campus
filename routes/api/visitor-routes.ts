import express from 'express'
import { protect, requireAdmin } from '../../middlewares/auth'
import {
	addToVisitorLog,
	getVisitors
} from '../../controllers/visitor-controller'

const visitorRouter = express.Router()

// The log itself is admin-only…
visitorRouter.get('/', protect, requireAdmin, getVisitors)

// …but anyone (including unauthenticated guests) can record their own visit.
visitorRouter.post('/new-visitor', addToVisitorLog)

export default visitorRouter

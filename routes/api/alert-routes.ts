import express from 'express'
import { protect, requireAdmin } from '../../middlewares/auth'
import { validate, validateParams, validateQuery } from '../../middlewares/validate'
import {
	createAlertSchema,
	paginationSchema
} from '../../lib/validation/schemas'
import { alertUsers, listAlerts, getAlertInbox } from '../../controllers/alert-controller'

const alertRouter = express.Router()

alertRouter.get('/', protect, requireAdmin, validateQuery(paginationSchema), listAlerts)
alertRouter.get('/inbox', protect, validateQuery(paginationSchema), getAlertInbox)
alertRouter.post('/new-alert', protect, requireAdmin, validate(createAlertSchema), alertUsers)

export default alertRouter

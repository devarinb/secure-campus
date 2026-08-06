import express from 'express'
import { protect, requireAdmin } from '../../middlewares/auth'
import { validate, validateParams, validateQuery } from '../../middlewares/validate'
import {
	reportIncidentSchema,
	updateIncidentStatusSchema,
	incidentStatusParamsSchema,
	paginationSchema
} from '../../lib/validation/schemas'
import {
	reportIncident,
	getOpenIncidents,
	listIncidents,
	updateIncidentStatus
} from '../../controllers/incident-controller'

const incidentRouter = express.Router()

incidentRouter.get('/open-incidents', protect, getOpenIncidents)
incidentRouter.get('/', protect, validateQuery(paginationSchema), listIncidents)
incidentRouter.post('/report', protect, validate(reportIncidentSchema), reportIncident)
incidentRouter.patch(
	'/:id/status',
	protect,
	requireAdmin,
	validateParams(incidentStatusParamsSchema),
	validate(updateIncidentStatusSchema),
	updateIncidentStatus
)

export default incidentRouter

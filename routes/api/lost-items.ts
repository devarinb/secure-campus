import express from 'express'
import { protect } from '../../middlewares/auth'
import { validate, validateQuery } from '../../middlewares/validate'
import { reportLostItemSchema, paginationSchema } from '../../lib/validation/schemas'
import { reportLostItem, listLostItems } from '../../controllers/lost-item-controller'

const lostItemRouter = express.Router()

lostItemRouter.get('/', protect, validateQuery(paginationSchema), listLostItems)
lostItemRouter.post('/report', protect, validate(reportLostItemSchema), reportLostItem)

export default lostItemRouter

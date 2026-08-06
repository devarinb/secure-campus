import express from 'express'
import { protect } from '../../middlewares/auth'
import { validate, validateQuery } from '../../middlewares/validate'
import { reportFoundItemSchema, paginationSchema } from '../../lib/validation/schemas'
import { reportFoundItem, listFoundItems } from '../../controllers/found-item-controller'

const foundItemRouter = express.Router()

foundItemRouter.get('/', protect, validateQuery(paginationSchema), listFoundItems)
foundItemRouter.post('/report', protect, validate(reportFoundItemSchema), reportFoundItem)

export default foundItemRouter

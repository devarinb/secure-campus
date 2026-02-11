import { ErrorRequestHandler } from 'express'
import Exception from '../exceptions/Exception'

export const errorHandler: ErrorRequestHandler = (
	err: Exception,
	req,
	res,
	next
) => {
	let statusCode = err.status || 500
	let message = err.message || 'Internal Server Error. Please try again'

	const prismaErrorCode = (err as { code?: string }).code

	if (prismaErrorCode === 'P2031') {
		statusCode = 503
		message =
			'MongoDB must run as a replica set for Prisma transactions. Please enable a replica set and try again.'
	}

	if (prismaErrorCode === 'P2002') {
		statusCode = 409
		message = 'A record with the same unique value already exists.'
	}

	console.error(err)

	res.status(statusCode).json({
		message,
		stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
	})
}

import { Request, Response, NextFunction } from 'express'
import { ZodSchema } from 'zod'
import BadRequestException from '../exceptions/BadRequestException'

/**
 * Validate `req.body` against a zod schema.
 * On failure throws 400 with the first issue's message.
 * On success replaces `req.body` with the parsed (coerced) value.
 */
export const validate =
	(schema: ZodSchema) => (req: Request, _res: Response, next: NextFunction) => {
		const result = schema.safeParse(req.body)
		if (!result.success) {
			const message = result.error.issues[0]?.message ?? 'Invalid request body.'
			throw new BadRequestException(message)
		}
		req.body = result.data
		next()
	}

/**
 * Validate `req.query` against a zod schema.
 * Express 5 makes `req.query`/`req.params` getters — direct assignment
 * throws `Cannot set property query of #<IncomingMessage>`.
 * We override via `defineProperty` so downstream handlers see coerced values.
 */
export const validateQuery =
	(schema: ZodSchema) => (req: Request, _res: Response, next: NextFunction) => {
		const result = schema.safeParse(req.query)
		if (!result.success) {
			const message = result.error.issues[0]?.message ?? 'Invalid query parameters.'
			throw new BadRequestException(message)
		}
		Object.defineProperty(req, 'query', {
			value: result.data,
			writable: true,
			enumerable: true,
			configurable: true
		})
		next()
	}

/**
 * Validate `req.params` against a zod schema.
 */
export const validateParams =
	(schema: ZodSchema) => (req: Request, _res: Response, next: NextFunction) => {
		const result = schema.safeParse(req.params)
		if (!result.success) {
			const message = result.error.issues[0]?.message ?? 'Invalid request parameters.'
			throw new BadRequestException(message)
		}
		Object.defineProperty(req, 'params', {
			value: result.data,
			writable: true,
			enumerable: true,
			configurable: true
		})
		next()
	}

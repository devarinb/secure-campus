import { Request, Response, NextFunction } from 'express'
import asyncHandler from 'express-async-handler'
import { verifyJwt } from '../lib/utils/jwt'
import prisma from '../lib/prisma'
import UnauthorizedException from '../exceptions/UnauthorizedException'
import ForbiddenException from '../exceptions/ForbiddenException'

// auth middleware
// will let user in only if a valid jwt is found in the cookie
export const protect = asyncHandler(
	async (req: Request, res: Response, next: NextFunction) => {
		const token: string | undefined = req.cookies['jwt']

		if (!token) {
			res.status(401)
			throw new UnauthorizedException(
				'No token found. Failed to authorize user.'
			)
		}

		let userId: string | undefined
		try {
			const decoded = verifyJwt(token)
			userId = typeof decoded === 'string' ? undefined : decoded.sub
		} catch (error) {
			res.status(401)
			throw new UnauthorizedException(
				'Not authorized, token validation failed.'
			)
		}

		if (!userId) {
			res.status(401)
			throw new UnauthorizedException('Not authorized, malformed token.')
		}

		const user = await prisma.user.findUnique({ where: { id: userId } })

		if (!user) {
			res.status(401)
			throw new UnauthorizedException('Not authorized, user no longer exists.')
		}

		const { password, ...userWithoutPassword } = user
		req.user = userWithoutPassword

		next()
	}
)

// optional auth — attaches req.user when a valid token is present, but never
// rejects the request. Used on endpoints that are public yet behave differently
// for an authenticated caller (e.g. registration).
export const attachUser = asyncHandler(
	async (req: Request, _res: Response, next: NextFunction) => {
		const token: string | undefined = req.cookies['jwt']
		if (!token) return next()

		try {
			const decoded = verifyJwt(token)
			const userId = typeof decoded === 'string' ? undefined : decoded.sub
			if (userId) {
				const user = await prisma.user.findUnique({ where: { id: userId } })
				if (user) {
					const { password, ...userWithoutPassword } = user
					req.user = userWithoutPassword
				}
			}
		} catch {
			// ignore — caller stays anonymous
		}

		next()
	}
)

// role guard — use after `protect`.
export const requireAdmin = (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	if (req.user?.role !== 'ADMIN') {
		res.status(403)
		throw new ForbiddenException('Admin access required.')
	}
	next()
}

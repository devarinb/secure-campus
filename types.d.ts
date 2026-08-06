import type { User as PrismaUser } from '@prisma/client'

type SafeUser = Omit<PrismaUser, 'password'>

declare global {
	namespace Express {
		interface Request {
			user?: SafeUser
		}
	}
}

export {}

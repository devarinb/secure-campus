import asyncHandler from 'express-async-handler'
import prisma from '../lib/prisma'
import BadRequestException from '../exceptions/BadRequestException'

export const getUsers = asyncHandler(async (_req, res) => {
	const users = await prisma.user.findMany({
		orderBy: { createdAt: 'desc' },
		select: {
			id: true,
			name: true,
			email: true,
			phoneNumber: true,
			createdAt: true,
			role: true,
			approved: true
		}
	})

	res.status(200).json(users)
})

export const approveUser = asyncHandler(async (req, res) => {
	const id = String(req.params.id)

	const user = await prisma.user.findUnique({ where: { id } })
	if (!user) {
		throw new BadRequestException('User not found.')
	}

	const updated = await prisma.user.update({
		where: { id },
		data: { approved: true },
		select: {
			id: true,
			name: true,
			email: true,
			phoneNumber: true,
			createdAt: true,
			role: true,
			approved: true
		}
	})

	res.status(200).json(updated)
})

import asyncHandler from 'express-async-handler'
import prisma from '../lib/prisma'
import BadRequestException from '../exceptions/BadRequestException'
import { parsePagination, paginationMeta } from '../lib/utils/pagination'

export const getUsers = asyncHandler(async (req, res) => {
	const { page, limit, skip, q } = parsePagination(req.query as Record<string, unknown>)

	const where = q
		? {
				OR: [
					{ name: { contains: q } },
					{ email: { contains: q } }
				]
			}
		: {}

	const [users, total] = await Promise.all([
		prisma.user.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			skip,
			take: limit,
			select: {
				id: true,
				name: true,
				email: true,
				phoneNumber: true,
				createdAt: true,
				role: true,
				approved: true
			}
		}),
		prisma.user.count({ where })
	])

	res.status(200).json({ data: users, pagination: paginationMeta(total, page, limit) })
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

import asyncHandler from 'express-async-handler'
import prisma from '../lib/prisma'
import { parsePagination, paginationMeta } from '../lib/utils/pagination'

export const reportFoundItem = asyncHandler(async (req, res) => {
	const { description } = req.body

	const created = await prisma.foundItem.create({
		data: {
			description,
			foundByUserId: req.user!.id
		}
	})

	res.status(201).json(created)
})

export const listFoundItems = asyncHandler(async (req, res) => {
	const { page, limit, skip, q } = parsePagination(req.query as Record<string, unknown>)

	const where: Record<string, unknown> = {}
	if (q) {
		where.description = { contains: q }
	}

	const [items, total] = await Promise.all([
		prisma.foundItem.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			skip,
			take: limit,
			include: { foundBy: { select: { id: true, name: true, email: true } } }
		}),
		prisma.foundItem.count({ where })
	])

	res.status(200).json({ data: items, pagination: paginationMeta(total, page, limit) })
})

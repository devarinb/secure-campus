import asyncHandler from 'express-async-handler'
import prisma from '../lib/prisma'
import { parsePagination, paginationMeta } from '../lib/utils/pagination'

export const reportLostItem = asyncHandler(async (req, res) => {
	const { itemName, itemDescription, itemPictureUrl } = req.body

	const createdLostItem = await prisma.lostItem.create({
		data: {
			name: itemName,
			description: itemDescription,
			imageUrl: itemPictureUrl,
			reportedById: req.user!.id
		}
	})

	res.status(201).json(createdLostItem)
})

export const listLostItems = asyncHandler(async (req, res) => {
	const { page, limit, skip, q } = parsePagination(req.query as Record<string, unknown>)

	const where: Record<string, unknown> = {}
	if (q) {
		where.OR = [{ name: { contains: q } }, { description: { contains: q } }]
	}

	const [items, total] = await Promise.all([
		prisma.lostItem.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			skip,
			take: limit,
			include: { reportedBy: { select: { id: true, name: true, email: true } } }
		}),
		prisma.lostItem.count({ where })
	])

	res.status(200).json({ data: items, pagination: paginationMeta(total, page, limit) })
})

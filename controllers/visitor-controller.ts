import asyncHandler from 'express-async-handler'
import { nanoid } from 'nanoid'
import prisma from '../lib/prisma'
import { parsePagination, paginationMeta } from '../lib/utils/pagination'

export const getVisitors = asyncHandler(async (req, res) => {
	const { page, limit, skip, q } = parsePagination(req.query as Record<string, unknown>)

	const where: Record<string, unknown> = {}
	if (q) {
		where.OR = [
			{ name: { contains: q } },
			{ purpose: { contains: q } },
			{ uniqueId: { contains: q } }
		]
	}

	const [visitors, total] = await Promise.all([
		prisma.visitor.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			skip,
			take: limit
		}),
		prisma.visitor.count({ where })
	])

	res.status(200).json({ data: visitors, pagination: paginationMeta(total, page, limit) })
})

export const addToVisitorLog = asyncHandler(async (req, res) => {
	const { name, purpose, checkInDate, checkOutDate } = req.body

	const uniqueId = nanoid(12)

	const newVisitor = await prisma.visitor.create({
		data: {
			name,
			purpose,
			uniqueId,
			checkIn: new Date(checkInDate),
			checkOut: new Date(checkOutDate)
		}
	})

	res.status(201).json(newVisitor)
})

import asyncHandler from 'express-async-handler'
import prisma from '../lib/prisma'
import BadRequestException from '../exceptions/BadRequestException'
import { parsePagination, paginationMeta } from '../lib/utils/pagination'

export const getGuards = asyncHandler(async (req, res) => {
	const { page, limit, skip, q } = parsePagination(req.query as Record<string, unknown>)

	const where: Record<string, unknown> = { role: 'GUARD' }
	if (q) {
		where.AND = [
			{ role: 'GUARD' },
			{ OR: [{ name: { contains: q } }, { email: { contains: q } }] }
		]
		delete where.role
	}

	const [guards, total] = await Promise.all([
		prisma.user.findMany({
			where,
			select: {
				id: true,
				name: true,
				email: true,
				role: true
			},
			orderBy: { createdAt: 'desc' },
			skip,
			take: limit
		}),
		prisma.user.count({ where })
	])

	res.status(200).json({ data: guards, pagination: paginationMeta(total, page, limit) })
})

export const assignGuard = asyncHandler(async (req, res) => {
	const { area, guard, startDate, endDate } = req.body

	// Verify guard exists and has GUARD role
	const guardUser = await prisma.user.findUnique({ where: { id: guard } })
	if (!guardUser || guardUser.role !== 'GUARD') {
		throw new BadRequestException('Selected user is not a guard.')
	}

	// Check for overlapping patrol for same guard
	const overlapping = await prisma.patrol.findFirst({
		where: {
			userId: guard,
			OR: [
				{
					startDate: { lte: new Date(endDate) },
					endDate: { gte: new Date(startDate) }
				}
			]
		}
	})
	if (overlapping) {
		throw new BadRequestException('Guard already has a patrol in that date range.')
	}

	const newPatrol = await prisma.patrol.create({
		data: {
			area,
			userId: guard,
			startDate: new Date(startDate),
			endDate: new Date(endDate)
		}
	})

	res.status(201).json(newPatrol)
})

export const listPatrols = asyncHandler(async (req, res) => {
	const { page, limit, skip, q } = parsePagination(req.query as Record<string, unknown>)

	const where: Record<string, unknown> = {}
	if (q) {
		where.area = { contains: q }
	}

	const [patrols, total] = await Promise.all([
		prisma.patrol.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			skip,
			take: limit,
			include: { user: { select: { id: true, name: true, email: true } } }
		}),
		prisma.patrol.count({ where })
	])

	res.status(200).json({ data: patrols, pagination: paginationMeta(total, page, limit) })
})

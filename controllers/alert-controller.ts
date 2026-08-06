import asyncHandler from 'express-async-handler'
import prisma from '../lib/prisma'
import { parsePagination, paginationMeta } from '../lib/utils/pagination'

export const alertUsers = asyncHandler(async (req, res) => {
	const { alertName, description, group } = req.body

	const created = await prisma.alert.create({
		data: {
			name: alertName,
			message: description,
			role: group
		}
	})

	res.status(201).json(created)
})

export const listAlerts = asyncHandler(async (req, res) => {
	const { page, limit, skip, q } = parsePagination(req.query as Record<string, unknown>)

	const where: Record<string, unknown> = {}
	if (q) {
		where.OR = [
			{ name: { contains: q } },
			{ message: { contains: q } }
		]
	}

	const [alerts, total] = await Promise.all([
		prisma.alert.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			skip,
			take: limit
		}),
		prisma.alert.count({ where })
	])

	res.status(200).json({ data: alerts, pagination: paginationMeta(total, page, limit) })
})

export const getAlertInbox = asyncHandler(async (req, res) => {
	const { page, limit, skip, q } = parsePagination(req.query as Record<string, unknown>)
	const role = req.user!.role

	const where: Record<string, unknown> = { role }
	if (q) {
		where.OR = [
			{ name: { contains: q } },
			{ message: { contains: q } }
		]
		// Need role filter AND text search
		const textFilter = where.OR
		delete where.OR
		where.AND = [{ role }, { OR: textFilter as unknown[] }]
	}

	const [alerts, total] = await Promise.all([
		prisma.alert.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			skip,
			take: limit
		}),
		prisma.alert.count({ where })
	])

	res.status(200).json({ data: alerts, pagination: paginationMeta(total, page, limit) })
})

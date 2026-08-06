import asyncHandler from 'express-async-handler'
import prisma from '../lib/prisma'
import NotFoundException from '../exceptions/NotFoundException'
import { parsePagination, paginationMeta } from '../lib/utils/pagination'

export const getOpenIncidents = asyncHandler(async (_req, res) => {
	const incidents = await prisma.incident.findMany({
		where: {
			status: 'OPEN'
		},
		orderBy: { createdAt: 'desc' }
	})

	res.status(200).json(incidents)
})

export const listIncidents = asyncHandler(async (req, res) => {
	const { page, limit, skip, q } = parsePagination(req.query as Record<string, unknown>)
	const rawStatus = req.query.status
	const status = typeof rawStatus === 'string' ? rawStatus : undefined

	const where: Record<string, unknown> = {}
	if (status && ['OPEN', 'INVESTIGATING', 'RESOLVED'].includes(status)) {
		where.status = status
	}
	if (q) {
		const textFilter = {
			OR: [{ name: { contains: q } }, { description: { contains: q } }]
		}
		if (where.status) {
			where.AND = [{ status: where.status }, textFilter]
			delete where.status
		} else {
			Object.assign(where, textFilter)
		}
	}

	const [incidents, total] = await Promise.all([
		prisma.incident.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			skip,
			take: limit,
			include: { submitter: { select: { id: true, name: true, email: true } } }
		}),
		prisma.incident.count({ where })
	])

	res.status(200).json({ data: incidents, pagination: paginationMeta(total, page, limit) })
})

export const reportIncident = asyncHandler(async (req, res) => {
	const { incidentName, description } = req.body

	const createdIncident = await prisma.incident.create({
		data: {
			name: incidentName,
			description,
			submitterId: req.user!.id
		}
	})

	res.status(201).json(createdIncident)
})

export const updateIncidentStatus = asyncHandler(async (req, res) => {
	const id = String(req.params.id)
	const { status } = req.body

	const existing = await prisma.incident.findUnique({ where: { id } })
	if (!existing) {
		throw new NotFoundException('Incident not found.')
	}

	const updated = await prisma.incident.update({
		where: { id: String(req.params.id) },
		data: { status }
	})

	res.status(200).json(updated)
})

/**
 * Parse pagination query params into Prisma-friendly values.
 * Expects `req.query` already validated by `paginationSchema` (page/limit/q).
 */
export function parsePagination(query: Record<string, unknown>) {
	const page = Math.max(1, Number(query.page) || 1)
	const limit = Math.min(100, Math.max(1, Number(query.limit) || 20))
	const q = typeof query.q === 'string' ? query.q.trim() : undefined
	const skip = (page - 1) * limit
	return { page, limit, skip, take: limit, q }
}

export function paginationMeta(total: number, page: number, limit: number) {
	return {
		page,
		limit,
		total,
		totalPages: Math.ceil(total / limit)
	}
}

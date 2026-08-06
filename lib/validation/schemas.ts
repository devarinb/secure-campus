import { z } from 'zod'

// ---------------------------------------------------------------------------
// Shared fragments
// ---------------------------------------------------------------------------

const emailSchema = z.string().trim().email('Enter a valid email address.').max(254)
const nameSchema = (label = 'Name') =>
	z
		.string()
		.trim()
		.min(2, `${label} must be at least 2 characters.`)
		.max(80, `${label} must be at most 80 characters.`)

const passwordSchema = z
	.string()
	.min(8, 'Password must be at least 8 characters.')
	.max(128, 'Password must be at most 128 characters.')
	.regex(/[A-Z]/, 'Password must contain an uppercase letter.')
	.regex(/[a-z]/, 'Password must contain a lowercase letter.')
	.regex(/[0-9]/, 'Password must contain a number.')
	.regex(/[^A-Za-z0-9]/, 'Password must contain a special character.')

const phoneSchema = z
	.string()
	.trim()
	.min(7, 'Phone number is too short.')
	.max(20, 'Phone number is too long.')

const genderEnum = z.enum(['MALE', 'FEMALE', 'PREFER_NOT_TO_SAY'])
const roleEnum = z.enum(['ADMIN', 'STUDENT', 'FACULTY', 'GUARD'])
const incidentStatusEnum = z.enum(['OPEN', 'INVESTIGATING', 'RESOLVED'])
const alertGroupEnum = z.enum(['STUDENT', 'FACULTY', 'GUARD', 'ADMIN'])

/** Validates a MongoDB ObjectId (24 hex chars). */
export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id format.')

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export const registerSchema = z.object({
	name: nameSchema('Full name'),
	email: emailSchema,
	password: passwordSchema,
	phoneNumber: phoneSchema,
	dateOfBirth: z.coerce
		.date({ message: 'Enter a valid date of birth.' })
		.refine((d) => !isNaN(d.getTime()), 'Enter a valid date of birth.')
		.refine((d) => d < new Date(), 'Date of birth must be in the past.')
		.refine((d) => {
			const age = (Date.now() - d.getTime()) / (365.25 * 24 * 60 * 60 * 1000)
			return age >= 10 && age <= 100
		}, 'Age must be between 10 and 100.'),
	city: z.string().trim().min(2, 'City is required.').max(80),
	country: z.string().trim().min(2, 'Country is required.').max(80),
	state: z.string().trim().min(2, 'State is required.').max(80),
	pincode: z.string().trim().min(3, 'Postal code is too short.').max(12),
	streetAddress1: z.string().trim().min(3, 'Street address is required.').max(200),
	streetAddress2: z.string().trim().max(200).optional().nullable(),
	gender: z
		.string()
		.trim()
		.optional()
		.transform((v) => (v ? v.trim().toUpperCase() : undefined))
		.pipe(genderEnum.optional())
		.transform((v) => v ?? 'PREFER_NOT_TO_SAY' as const),
	role: z
		.string()
		.trim()
		.optional()
		.transform((v) => (v ? v.trim().toUpperCase() : undefined))
		.pipe(roleEnum.optional())
})

export const loginSchema = z.object({
	email: emailSchema,
	password: z.string().min(1, 'Password is required.').max(128)
})

// ---------------------------------------------------------------------------
// Incident
// ---------------------------------------------------------------------------

export const reportIncidentSchema = z.object({
	incidentName: z.string().trim().min(3, 'Title must be at least 3 characters.').max(120),
	description: z.string().trim().min(10, 'Description must be at least 10 characters.').max(2000)
})

export const updateIncidentStatusSchema = z.object({
	status: incidentStatusEnum
})

// ---------------------------------------------------------------------------
// Lost & Found
// ---------------------------------------------------------------------------

export const reportLostItemSchema = z.object({
	itemName: z.string().trim().min(2, 'Item name is required.').max(80),
	itemDescription: z.string().trim().min(10, 'Description must be at least 10 characters.').max(2000),
	itemPictureUrl: z
		.string()
		.trim()
		.url('Enter a valid URL.')
		.max(2048)
		.optional()
		.or(z.literal(''))
		.transform((v) => (v ? v : undefined))
})

export const reportFoundItemSchema = z.object({
	description: z.string().trim().min(10, 'Description must be at least 10 characters.').max(1000)
})

// ---------------------------------------------------------------------------
// Alert
// ---------------------------------------------------------------------------

export const createAlertSchema = z.object({
	alertName: z.string().trim().min(3, 'Alert title must be at least 3 characters.').max(80),
	description: z.string().trim().min(10, 'Message must be at least 10 characters.').max(1000),
	group: alertGroupEnum
})

// ---------------------------------------------------------------------------
// Visitor
// ---------------------------------------------------------------------------

export const createVisitorSchema = z
	.object({
		name: nameSchema('Visitor name'),
		purpose: z.string().trim().min(3, 'Purpose must be at least 3 characters.').max(200),
		checkInDate: z.coerce
			.date({ message: 'Enter a valid check-in date.' })
			.refine((d) => !isNaN(d.getTime()), 'Enter a valid check-in date.'),
		checkOutDate: z.coerce
			.date({ message: 'Enter a valid check-out date.' })
			.refine((d) => !isNaN(d.getTime()), 'Enter a valid check-out date.')
	})
	.refine((v) => v.checkOutDate >= v.checkInDate, {
		message: 'Check-out must be on or after check-in.',
		path: ['checkOutDate']
	})

// ---------------------------------------------------------------------------
// Guard / Patrol
// ---------------------------------------------------------------------------

export const assignPatrolSchema = z
	.object({
		area: z.string().trim().min(2, 'Area is required.').max(80),
		guard: objectIdSchema,
		startDate: z.coerce
			.date({ message: 'Enter a valid start date.' })
			.refine((d) => !isNaN(d.getTime()), 'Enter a valid start date.'),
		endDate: z.coerce
			.date({ message: 'Enter a valid end date.' })
			.refine((d) => !isNaN(d.getTime()), 'Enter a valid end date.')
	})
	.refine((v) => v.endDate >= v.startDate, {
		message: 'End date must be on or after start date.',
		path: ['endDate']
	})

// ---------------------------------------------------------------------------
// Pagination
// ---------------------------------------------------------------------------

export const paginationSchema = z.object({
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(100).default(20),
	q: z.string().trim().max(100).optional()
})

export const approveUserParamsSchema = z.object({
	id: objectIdSchema
})

export const incidentStatusParamsSchema = z.object({
	id: objectIdSchema
})

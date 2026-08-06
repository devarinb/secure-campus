import { describe, it, expect, vi, beforeEach } from 'vitest'

// Lightweight unit tests for validation + route wiring.
// These intentionally mock prisma so they run without a DB.

vi.mock('../lib/prisma', () => ({
	default: {
		user: { findUnique: vi.fn(), create: vi.fn(), findMany: vi.fn(), count: vi.fn() },
		incident: { findMany: vi.fn(), create: vi.fn(), findUnique: vi.fn(), update: vi.fn(), count: vi.fn() },
		alert: { create: vi.fn(), findMany: vi.fn(), count: vi.fn() },
		visitor: { findMany: vi.fn(), count: vi.fn() },
		foundItem: { findMany: vi.fn(), count: vi.fn() }
	}
}))

import { registerSchema, loginSchema } from '../lib/validation/schemas'
import { parsePagination } from '../lib/utils/pagination'

describe('validation schemas', () => {
	it('registerSchema rejects bad email', () => {
		const r = registerSchema.safeParse({
			name: 'Test User',
			email: 'not-an-email',
			password: 'Abcdef1!',
			phoneNumber: '9999999999',
			dateOfBirth: '2000-01-01',
			gender: 'MALE',
			city: 'Delhi',
			country: 'India',
			state: 'Delhi',
			pincode: '110001',
			streetAddress1: '123 Main St'
		})
		expect(r.success).toBe(false)
	})

	it('registerSchema rejects weak password', () => {
		const r = registerSchema.safeParse({
			name: 'Test User',
			email: 'test@example.com',
			password: 'weak',
			phoneNumber: '9999999999',
			dateOfBirth: '2000-01-01',
			city: 'Delhi',
			country: 'India',
			state: 'Delhi',
			pincode: '110001',
			streetAddress1: '123 Main St'
		})
		expect(r.success).toBe(false)
	})

	it('registerSchema accepts valid payload', () => {
		const r = registerSchema.safeParse({
			name: 'Test User',
			email: 'test@example.com',
			password: 'StrongP@ss1',
			phoneNumber: '9999999999',
			dateOfBirth: '2000-01-01',
			gender: 'MALE',
			city: 'Delhi',
			country: 'India',
			state: 'Delhi',
			pincode: '110001',
			streetAddress1: '123 Main St'
		})
		expect(r.success).toBe(true)
	})

	it('registerSchema rejects future birth date', () => {
		const r = registerSchema.safeParse({
			name: 'Test User',
			email: 'test@example.com',
			password: 'StrongP@ss1',
			phoneNumber: '9999999999',
			dateOfBirth: '2099-01-01',
			city: 'Delhi',
			country: 'India',
			state: 'Delhi',
			pincode: '110001',
			streetAddress1: '123 Main St'
		})
		expect(r.success).toBe(false)
	})

	it('loginSchema requires password', () => {
		const r = loginSchema.safeParse({ email: 'test@example.com', password: '' })
		expect(r.success).toBe(false)
	})
})

describe('pagination helper', () => {
	it('defaults to page 1', () => {
		const p = parsePagination({})
		expect(p.page).toBe(1)
		expect(p.limit).toBe(20)
		expect(p.skip).toBe(0)
	})

	it('computes skip', () => {
		const p = parsePagination({ page: '3', limit: '10' })
		expect(p.skip).toBe(20)
	})
})

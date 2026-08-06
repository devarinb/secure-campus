/**
 * Database seed — bootstraps a usable Secure Campus instance.
 *
 * Run with:  pnpm run seed   (or: npx tsx prisma/seed.ts)
 *
 * Idempotent: users are upserted by email; sample incidents/visitors are
 * only created when the collections are empty.
 */
import prisma from '../lib/prisma'
import { hash } from '../lib/utils/hash'
import { $Enums } from '@prisma/client'

const baseAddress = {
	streetAddress1: '1 University Drive',
	country: 'India',
	city: 'Kolkata',
	state: 'West Bengal',
	pincode: '700001'
}

type SeedUser = {
	name: string
	email: string
	password: string
	phoneNumber: string
	role: $Enums.Role
	gender: $Enums.Gender
}

const users: SeedUser[] = [
	{
		name: 'Campus Administrator',
		email: 'admin@campus.edu',
		password: 'Admin@12345',
		phoneNumber: '+91 90000 00001',
		role: 'ADMIN',
		gender: 'PREFER_NOT_TO_SAY'
	},
	{
		name: 'Ravi Sharma',
		email: 'guard.ravi@campus.edu',
		password: 'Password@123',
		phoneNumber: '+91 90000 00002',
		role: 'GUARD',
		gender: 'MALE'
	},
	{
		name: 'Meera Nair',
		email: 'guard.meera@campus.edu',
		password: 'Password@123',
		phoneNumber: '+91 90000 00003',
		role: 'GUARD',
		gender: 'FEMALE'
	},
	{
		name: 'Dr. Anita Bose',
		email: 'faculty.anita@campus.edu',
		password: 'Password@123',
		phoneNumber: '+91 90000 00004',
		role: 'FACULTY',
		gender: 'FEMALE'
	},
	{
		name: 'Arjun Mehta',
		email: 'student.arjun@campus.edu',
		password: 'Password@123',
		phoneNumber: '+91 90000 00005',
		role: 'STUDENT',
		gender: 'MALE'
	}
]

async function main() {
	console.log('Seeding users…')
	const created: Record<string, string> = {}

	for (const u of users) {
		const passwordHash = await hash(u.password)
		const record = await prisma.user.upsert({
			where: { email: u.email },
			update: {
				name: u.name,
				role: u.role,
				phoneNumber: u.phoneNumber,
				approved: true
			},
			create: {
				name: u.name,
				email: u.email,
				password: passwordHash,
				phoneNumber: u.phoneNumber,
				role: u.role,
				gender: u.gender,
				dateOfBirth: new Date('1995-01-01'),
				approved: true,
				...baseAddress
			}
		})
		created[u.email] = record.id
		console.log(`  • ${u.role.padEnd(7)} ${u.email}`)
	}

	const studentId = created['student.arjun@campus.edu']

	if ((await prisma.incident.count()) === 0) {
		console.log('Seeding sample incidents…')
		await prisma.incident.createMany({
			data: [
				{
					name: 'Broken light near Block C',
					description: 'Pathway light flickering after dark — safety concern.',
					status: 'OPEN',
					submitterId: studentId
				},
				{
					name: 'Unattended bag in library',
					description: 'Bag left near the reading hall for over an hour.',
					status: 'INVESTIGATING',
					submitterId: studentId
				}
			]
		})
	}

	if ((await prisma.visitor.count()) === 0) {
		console.log('Seeding sample visitors…')
		await prisma.visitor.createMany({
			data: [
				{
					name: 'Sunita Rao',
					purpose: 'Guest lecture',
					uniqueId: 'VIS-SEED-001',
					checkIn: new Date(),
					checkOut: new Date(Date.now() + 4 * 60 * 60 * 1000)
				},
				{
					name: 'Parents — Open Day',
					purpose: 'Campus tour',
					uniqueId: 'VIS-SEED-002',
					checkIn: new Date(),
					checkOut: new Date(Date.now() + 6 * 60 * 60 * 1000)
				}
			]
		})
	}

	console.log('\nSeed complete.')
	console.log('Admin login →  admin@campus.edu  /  Admin@12345')
}

main()
	.catch((e) => {
		console.error('Seed failed:', e)
		process.exit(1)
	})
	.finally(async () => {
		await prisma.$disconnect()
	})

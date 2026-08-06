import asyncHandler from 'express-async-handler'
import config from '../config'
import prisma from '../lib/prisma'
import { hash, verify } from '../lib/utils/hash'
import { signJwt } from '../lib/utils/jwt'
import BadRequestException from '../exceptions/BadRequestException'
import ForbiddenException from '../exceptions/ForbiddenException'
import { $Enums } from '@prisma/client'

const normalizeGender = (gender: unknown): $Enums.Gender => {
	if (typeof gender !== 'string') return 'PREFER_NOT_TO_SAY'

	const value = gender.trim().toUpperCase()

	if (value === 'MALE') return 'MALE'
	if (value === 'FEMALE') return 'FEMALE'
	if (value === 'NONE' || value === 'PREFER NOT TO SAY') return 'PREFER_NOT_TO_SAY'
	if (value === 'PREFER_NOT_TO_SAY') return 'PREFER_NOT_TO_SAY'

	return 'PREFER_NOT_TO_SAY'
}

const normalizeRole = (role: unknown): $Enums.Role => {
	if (typeof role !== 'string') return 'STUDENT'
	const value = role.trim().toUpperCase()
	if (value === 'ADMIN') return 'ADMIN'
	if (value === 'FACULTY') return 'FACULTY'
	if (value === 'GUARD') return 'GUARD'
	return 'STUDENT'
}

export const registerUser = asyncHandler(async (req, res) => {
	const {
		name,
		email,
		password,
		city,
		country,
		pincode,
		streetAddress1,
		streetAddress2,
		phoneNumber,
		dateOfBirth,
		state,
		gender,
		role
	} = req.body

	const userExists = await prisma.user.findUnique({
		where: {
			email
		}
	})

	if (userExists) {
		throw new BadRequestException('User already exists with the same email!')
	}

	// An authenticated admin onboarding a member can pick the role and the
	// account is approved immediately. A public self-registration is always a
	// STUDENT and stays pending until an admin approves it.
	const isAdmin = req.user?.role === 'ADMIN'

	const passwordHash = await hash(password)

	const user = await prisma.user.create({
		data: {
			name,
			email,
			password: passwordHash,
			city,
			country,
			dateOfBirth: new Date(dateOfBirth),
			phoneNumber,
			pincode,
			state,
			streetAddress1,
			streetAddress2: streetAddress2 || null,
			gender: normalizeGender(gender),
			role: isAdmin ? normalizeRole(role) : 'STUDENT',
			approved: isAdmin
		}
	})

	const { password: _, ...userWithoutPassword } = user

	res.status(201).json(userWithoutPassword)
})

export const login = asyncHandler(async (req, res) => {
	const { email, password } = req.body

	const userExists = await prisma.user.findUnique({
		where: {
			email
		}
	})

	if (!userExists) {
		throw new BadRequestException('Please check your inputs and try again.')
	}

	const passwordMatch = await verify(password, userExists.password)

	if (!passwordMatch) {
		throw new BadRequestException('Please check your inputs and try again.')
	}

	if (!userExists.approved) {
		throw new ForbiddenException(
			'Your account is pending admin approval. Please check back later.'
		)
	}

	const token = signJwt({ sub: userExists.id })

	res.cookie('jwt', token, {
		httpOnly: true,
		secure: config.get('env') !== 'development',
		sameSite: 'strict',
		maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
	})

	const { password: _, ...userWithoutPassword } = userExists

	res.status(200).json({
		...userWithoutPassword
	})
})

export const logout = asyncHandler(async (req, res) => {
	res.clearCookie('jwt')
	res.status(200).json({
		message: 'Logged out successfully!'
	})
})

export const userDetails = asyncHandler(async (req, res) => {
	const user = await prisma.user.findUnique({
		where: {
			id: req.user!.id
		},
		include: {
			alerts: true,
			FoundItem: true,
			Incident: true,
			LostItem: true,
			Patrol: true
		}
	})

	if (!user) {
		throw new BadRequestException('User not found.')
	}

	const { password, ...userWithoutPassword } = user

	res.status(200).json(userWithoutPassword)
})

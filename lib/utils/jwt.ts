import jwt, { JwtPayload } from 'jsonwebtoken'
import config from '../../config'

const PRIVATE_KEY = Buffer.from(String(config.get('jwt.privateKey')), 'base64').toString('utf8')
const PUBLIC_KEY = Buffer.from(String(config.get('jwt.publicKey')), 'base64').toString('utf8')

if (!PRIVATE_KEY || !PUBLIC_KEY) {
	throw new Error('JWT keys are empty after base64 decoding. Check JWT_PRIVATE_KEY / JWT_PUBLIC_KEY.')
}

export const signJwt = (payload: Record<string, unknown>) => {
	try {
		const accessToken = jwt.sign(payload, PRIVATE_KEY, {
			algorithm: 'RS256',
			expiresIn: '7d'
		})

		return accessToken
	} catch {
		throw new Error('unable to sign JWT')
	}
}

export const verifyJwt = (token: string) => {
	try {
		const payload = jwt.verify(token, PUBLIC_KEY, {
			algorithms: ['RS256']
		})

		return payload as JwtPayload
	} catch {
		throw new Error('JWT verification failed')
	}
}

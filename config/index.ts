import 'dotenv/config'

/**
 * Centralised, typed application configuration.
 *
 * Every value is sourced from environment variables (see `.env.example`).
 * Required variables are validated at startup so the process fails fast
 * with a clear message instead of misbehaving later.
 */

const required = (key: string): string => {
	const value = process.env[key]
	if (!value || value.trim() === '') {
		throw new Error(
			`Missing required environment variable "${key}". ` +
				`Copy .env.example to .env and fill it in.`
		)
	}
	return value
}

const config = {
	env: process.env.NODE_ENV || 'development',
	port: parseInt(process.env.PORT || '3000', 10),
	databaseUrl: required('DATABASE_URL'),
	jwt: {
		// Stored base64-encoded; decoded to PEM where they are consumed.
		privateKey: required('JWT_PRIVATE_KEY').replace(/\\n/g, '\n'),
		publicKey: required('JWT_PUBLIC_KEY').replace(/\\n/g, '\n')
	},
	get(key: string) {
		const keys = key.split('.')
		let value: any = this
		for (const k of keys) {
			value = value[k]
		}
		return value
	}
}

export default config

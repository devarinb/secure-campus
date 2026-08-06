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
	clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
	databaseUrl: required('DATABASE_URL'),
	jwt: {
		// Stored base64-encoded; decoded to PEM where they are consumed.
		privateKey: required('JWT_PRIVATE_KEY').replace(/\\n/g, '\n'),
		publicKey: required('JWT_PUBLIC_KEY').replace(/\\n/g, '\n')
	},
	/** @deprecated Prefer direct property access (e.g. `config.port`). */
	get(key: string) {
		const keys = key.split('.')
		let value: unknown = this as unknown as Record<string, unknown>
		for (const k of keys) {
			value = (value as Record<string, unknown>)[k]
		}
		return value
	}
}

export default config

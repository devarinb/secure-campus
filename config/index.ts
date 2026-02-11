import 'dotenv/config'

const config = {
	env: process.env.NODE_ENV || 'development',
	port: parseInt(process.env.PORT || '3000', 10),
	databaseUrl: process.env.DATABASE_URL || '',
	jwt: {
		privateKey: (process.env.JWT_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
		publicKey: (process.env.JWT_PUBLIC_KEY || '').replace(/\\n/g, '\n')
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

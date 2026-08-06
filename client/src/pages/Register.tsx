import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, Clock } from '@phosphor-icons/react'
import { PublicShell } from '@/components/public-shell'
import { RegistrationForm } from '@/components/registration-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

const Register = () => {
	const [done, setDone] = useState(false)

	if (done) {
		return (
			<PublicShell width="max-w-md">
				<Card>
					<CardContent className="flex flex-col items-center gap-4 py-10 text-center">
						<div className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
							<CheckCircle className="size-7" weight="fill" />
						</div>
						<div>
							<h2 className="text-lg font-semibold">Account created</h2>
							<p className="mt-1 text-sm text-muted-foreground">
								Your registration is awaiting administrator approval. You'll be
								able to sign in once an admin approves your account.
							</p>
						</div>
						<div className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 font-mono text-xs text-muted-foreground">
							<Clock className="size-3.5" />
							Pending approval
						</div>
						<Button asChild className="mt-2">
							<Link to="/">Back to sign in</Link>
						</Button>
					</CardContent>
				</Card>
			</PublicShell>
		)
	}

	return (
		<PublicShell width="max-w-2xl">
			<div className="mb-6 text-center">
				<h2 className="text-xl font-semibold tracking-tight">
					Create your student account
				</h2>
				<p className="mt-1 text-sm text-muted-foreground">
					Register below. An administrator will review and approve your account
					before you can sign in.
				</p>
			</div>

			<RegistrationForm isAdmin={false} onSuccess={() => setDone(true)} />

			<p className="mt-6 text-center text-sm text-muted-foreground">
				Already have an account?{' '}
				<Link to="/" className="font-medium text-primary hover:underline">
					Sign in
				</Link>
			</p>
		</PublicShell>
	)
}

export default Register

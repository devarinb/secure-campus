import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle } from '@phosphor-icons/react'
import { PublicShell } from '@/components/public-shell'
import { VisitorForm } from '@/components/visitor-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

const VisitorCheckIn = () => {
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
							<h2 className="text-lg font-semibold">Visit logged</h2>
							<p className="mt-1 text-sm text-muted-foreground">
								Thanks! Your visit has been recorded with campus security.
							</p>
						</div>
						<div className="flex flex-wrap justify-center gap-2">
							<Button variant="outline" onClick={() => setDone(false)}>
								Log another visit
							</Button>
							<Button asChild>
								<Link to="/">Back to sign in</Link>
							</Button>
						</div>
					</CardContent>
				</Card>
			</PublicShell>
		)
	}

	return (
		<PublicShell width="max-w-lg">
			<div className="mb-6 text-center">
				<h2 className="text-xl font-semibold tracking-tight">
					Log your campus visit
				</h2>
				<p className="mt-1 text-sm text-muted-foreground">
					No account needed — just tell us who you are and why you're visiting.
				</p>
			</div>

			<VisitorForm onSuccess={() => setDone(true)} />

			<p className="mt-6 text-center text-sm text-muted-foreground">
				Campus member?{' '}
				<Link to="/" className="font-medium text-primary hover:underline">
					Sign in
				</Link>
			</p>
		</PublicShell>
	)
}

export default VisitorCheckIn

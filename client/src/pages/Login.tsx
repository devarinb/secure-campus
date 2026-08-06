import { FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import {
	CircleNotch,
	Eye,
	EyeSlash,
	Lock,
	Envelope
} from '@phosphor-icons/react'
import { useAuthContext } from '@/context/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { PublicShell } from '@/components/public-shell'

const Login = () => {
	const { logIn } = useAuthContext()
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [showPassword, setShowPassword] = useState(false)
	const [submitting, setSubmitting] = useState(false)

	const loginHandler = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault()
		setSubmitting(true)
		try {
			await logIn(email, password)
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<PublicShell>
			<Card className="shadow-lg shadow-black/[0.06] dark:shadow-black/25">
				<CardContent className="pt-6">
					<h2 className="text-xl font-semibold tracking-tight">
						Sign in to your account
					</h2>
					<p className="mt-1 text-sm text-muted-foreground">
						Enter your credentials to continue.
					</p>

					<form onSubmit={loginHandler} className="mt-6 space-y-5">
						<div className="space-y-2">
							<Label htmlFor="email">Email address</Label>
							<div className="relative">
								<Envelope className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
								<Input
									id="email"
									type="email"
									autoComplete="email"
									placeholder="you@campus.edu"
									required
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									className="pl-9"
								/>
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="password">Password</Label>
							<div className="relative">
								<Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
								<Input
									id="password"
									type={showPassword ? 'text' : 'password'}
									autoComplete="current-password"
									placeholder="••••••••"
									required
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									className="px-9"
								/>
								<button
									type="button"
									onClick={() => setShowPassword((v) => !v)}
									aria-label={showPassword ? 'Hide password' : 'Show password'}
									className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
								>
									{showPassword ? (
										<EyeSlash className="size-4" />
									) : (
										<Eye className="size-4" />
									)}
								</button>
							</div>
						</div>

						<Button type="submit" className="w-full" disabled={submitting}>
							{submitting && <CircleNotch className="size-4 animate-spin" />}
							{submitting ? 'Signing in…' : 'Sign in'}
						</Button>
					</form>
				</CardContent>
			</Card>

			<div className="mt-6 space-y-2 text-center text-sm">
				<p className="text-muted-foreground">
					New student?{' '}
					<Link
						to="/register"
						className="font-medium text-primary hover:underline"
					>
						Create an account
					</Link>
				</p>
				<p className="text-muted-foreground">
					Visiting campus?{' '}
					<Link
						to="/visitor-checkin"
						className="font-medium text-primary hover:underline"
					>
						Log your visit
					</Link>
				</p>
			</div>
		</PublicShell>
	)
}

export default Login

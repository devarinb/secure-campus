import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import { ThemeToggle } from '@/components/theme-toggle'

/**
 * Full-screen, centered shell for unauthenticated pages
 * (sign in, self-registration, visitor check-in). No app chrome.
 */
export function PublicShell({
	children,
	width = 'max-w-sm'
}: {
	children: ReactNode
	width?: string
}) {
	return (
		<div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-12">
			{/* Dot grid, vignetted so it fades toward the edges. */}
			<div
				aria-hidden
				className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_70%_65%_at_50%_45%,black,transparent)]"
			/>
			{/* Faint emerald glow behind the content. */}
			<div
				aria-hidden
				className="absolute left-1/2 top-1/3 size-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.07] blur-[110px]"
			/>

			<div className="absolute right-4 top-4">
				<ThemeToggle />
			</div>

			<div className="stagger relative flex w-full flex-col items-center">
				<Link
					to="/"
					className="mb-8 flex items-center gap-2.5"
					aria-label="Secure Campus home"
				>
					<div className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
						<ShieldCheck className="size-5" weight="fill" />
					</div>
					<span className="text-lg font-semibold tracking-tight">
						Secure Campus
					</span>
				</Link>

				<div className={cn('w-full', width)}>{children}</div>
			</div>
		</div>
	)
}

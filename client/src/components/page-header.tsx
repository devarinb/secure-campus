import type { ReactNode } from 'react'
import type { Icon } from '@phosphor-icons/react'

export function PageHeader({
	icon: Icon,
	title,
	description,
	action
}: {
	icon?: Icon
	title: string
	description?: string
	action?: ReactNode
}) {
	return (
		<div className="mb-6 flex flex-wrap items-start justify-between gap-4 sm:mb-8">
			<div className="flex items-start gap-3">
				{Icon && (
					<div className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
						<Icon className="size-5" />
					</div>
				)}
				<div>
					<h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
						{title}
					</h2>
					{description && (
						<p className="mt-1 text-sm text-muted-foreground">{description}</p>
					)}
				</div>
			</div>
			{action}
		</div>
	)
}

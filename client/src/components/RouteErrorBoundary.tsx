import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { ShieldWarning } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'

const RouteErrorBoundary = () => {
	const error = useRouteError()

	let title = 'Something went wrong'
	let description = 'Please refresh the page and try again.'

	if (isRouteErrorResponse(error)) {
		title = `${error.status} ${error.statusText}`
		description =
			error.data?.message ?? 'The page you requested could not be loaded.'
	} else if (error instanceof Error) {
		description = error.message
	}

	return (
		<div className="grid min-h-screen place-items-center bg-background bg-grid px-6">
			<div className="w-full max-w-md text-center">
				<div className="mx-auto mb-6 grid size-14 place-items-center rounded-2xl border border-destructive/30 bg-destructive/10 text-destructive">
					<ShieldWarning className="size-7" />
				</div>
				<h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
				<p className="mt-2 text-sm text-muted-foreground">{description}</p>
				<Button className="mt-6" onClick={() => window.location.assign('/')}>
					Back to safety
				</Button>
			</div>
		</div>
	)
}

export default RouteErrorBoundary

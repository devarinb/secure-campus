import { isRouteErrorResponse, useRouteError } from 'react-router-dom'

const RouteErrorBoundary = () => {
	const error = useRouteError()

	let title = 'Something went wrong'
	let description = 'Please refresh the page and try again.'

	if (isRouteErrorResponse(error)) {
		title = `${error.status} ${error.statusText}`
		description = error.data?.message ?? 'The page you requested could not be loaded.'
	} else if (error instanceof Error) {
		description = error.message
	}

	return (
		<section style={{ padding: '2rem' }}>
			<h1>{title}</h1>
			<p>{description}</p>
		</section>
	)
}

export default RouteErrorBoundary

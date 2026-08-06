import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { CircleNotch } from '@phosphor-icons/react'
import { homeForRole, useAuthContext, type Role } from '@/context/auth'

const Checking = () => (
	<div className="grid min-h-screen place-items-center bg-background">
		<CircleNotch className="size-6 animate-spin text-muted-foreground" />
	</div>
)

/** Blocks unauthenticated users; optionally enforces a role allow-list. */
export function ProtectedRoute({
	children,
	roles
}: {
	children: ReactNode
	roles?: Role[]
}) {
	const {
		state: { isAuthenticated, user, isVerifying }
	} = useAuthContext()
	const location = useLocation()

	if (isVerifying) return <Checking />

	if (!isAuthenticated || !user) {
		return <Navigate to="/" replace state={{ from: location.pathname }} />
	}

	if (roles && !roles.includes(user.role)) {
		// Authenticated but not allowed here — send to their own home.
		return <Navigate to={homeForRole(user.role)} replace />
	}

	return <>{children}</>
}

/** Keeps already-authenticated users out of the login screen. */
export function PublicOnlyRoute({ children }: { children: ReactNode }) {
	const {
		state: { isAuthenticated, user, isVerifying }
	} = useAuthContext()

	if (isVerifying) return <Checking />

	if (isAuthenticated && user) {
		return <Navigate to={homeForRole(user.role)} replace />
	}

	return <>{children}</>
}

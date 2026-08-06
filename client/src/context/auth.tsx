import {
	createContext,
	useContext,
	useEffect,
	useState,
	type ReactNode
} from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useLocalStorage } from '@uidotdev/usehooks'
import { api } from '@/lib/api'

export type Role = 'STUDENT' | 'ADMIN' | 'FACULTY' | 'GUARD'

export type User = {
	id: string
	email: string
	name: string
	role: Role
}

type StateType = {
	isAuthenticated: boolean
	user: User | null
	isVerifying: boolean
}

type AuthContextType = {
	state: StateType
	logIn: (email: string, password: string) => Promise<void>
	logOut: (options?: { silent?: boolean }) => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
	state: { isAuthenticated: false, user: null, isVerifying: true },
	logIn: async () => {},
	logOut: async () => {}
})

/** Where each role lands after authenticating. */
export const homeForRole = (role: Role): string =>
	role === 'ADMIN' ? '/dashboard' : '/incident'

export const useAuthContext = () => useContext(AuthContext)

export const AuthContextProvider = ({ children }: { children: ReactNode }) => {
	const [isAuthenticated, setAuthenticationStatus] = useLocalStorage<boolean>(
		'isAuthenticated',
		false
	)
	const [authenticatedUser, setAuthenticatedUser] =
		useLocalStorage<User | null>('authenticatedUser', null)

	const [isVerifying, setIsVerifying] = useState(isAuthenticated)

	const navigate = useNavigate()

	// Reconcile localStorage with server on mount — prevents spoofed isAuthenticated
	useEffect(() => {
		if (!isAuthenticated) {
			setIsVerifying(false)
			return
		}
		let cancelled = false
		api<User & { message?: string }>('/api/auth/me')
			.then(({ ok, data }) => {
				if (cancelled) return
				if (ok && (data as User).id) {
					// Refresh user from server (role may have changed)
					setAuthenticatedUser({
						id: (data as User).id,
						email: (data as User).email,
						name: (data as User).name,
						role: (data as User).role
					})
				} else {
					setAuthenticationStatus(false)
					setAuthenticatedUser(null)
				}
			})
			.finally(() => {
				if (!cancelled) setIsVerifying(false)
			})
		return () => {
			cancelled = true
		}
		// Only run once on mount
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	const logIn = async (email: string, password: string) => {
		const { ok, status, data } = await api<User & { message?: string }>(
			'/api/auth/login',
			{ method: 'POST', body: JSON.stringify({ email, password }) }
		)

		if (status === 0) {
			toast.error('Unable to reach server. Please try again.')
			return
		}

		if (ok && data.id) {
			setAuthenticatedUser({
				id: data.id,
				email: data.email,
				name: data.name,
				role: data.role
			})
			setAuthenticationStatus(true)
			toast.success(`Welcome back, ${data.name.split(' ')[0]}.`)
			navigate(homeForRole(data.role))
		} else {
			toast.error(data.message || 'Check your inputs & try again.')
		}
	}

	const logOut = async (options?: { silent?: boolean }) => {
		await api('/api/auth/logout', { method: 'POST' })
		setAuthenticationStatus(false)
		setAuthenticatedUser(null)
		navigate('/')
		if (!options?.silent) toast.success('Logged out successfully.')
	}

	// If any request reports the session expired, drop the user gracefully.
	useEffect(() => {
		const onUnauthorized = () => {
			if (isAuthenticated) {
				setAuthenticationStatus(false)
				setAuthenticatedUser(null)
				navigate('/')
				toast.error('Your session expired. Please sign in again.')
			}
		}
		window.addEventListener('app:unauthorized', onUnauthorized)
		return () =>
			window.removeEventListener('app:unauthorized', onUnauthorized)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isAuthenticated])

	return (
		<AuthContext.Provider
			value={{
				state: { isAuthenticated, user: authenticatedUser, isVerifying },
				logIn,
				logOut
			}}
		>
			{children}
		</AuthContext.Provider>
	)
}

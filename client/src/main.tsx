import React, { Suspense, lazy } from 'react'
import ReactDOM from 'react-dom/client'
import { CircleNotch } from '@phosphor-icons/react'
import {
	Navigate,
	Outlet,
	RouterProvider,
	createBrowserRouter
} from 'react-router-dom'

import './index.css'

import Layout from './Layout'
import RouteErrorBoundary from '@/components/RouteErrorBoundary'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { AuthContextProvider } from '@/context/auth'
import {
	ProtectedRoute,
	PublicOnlyRoute
} from '@/components/route-guards'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Alert from './pages/Alert'
import Incident from './pages/Incident'
import LostItem from './pages/LostItem'
import Patrolling from './pages/Patrolling'
import Visitor from './pages/Visitor'
import VisitorCheckIn from './pages/VisitorCheckIn'
import Profile from './pages/Profile'
import Inbox from './pages/Inbox'
import FoundItem from './pages/FoundItem'
import IncidentBoard from './pages/IncidentBoard'

// Registration pulls in the bundled country/state dataset, so load it on
// demand to keep the login & app bundle lean.
const Register = lazy(() => import('./pages/Register'))
const Registration = lazy(() => import('./pages/Registration'))

const PageFallback = () => (
	<div className="grid min-h-screen place-items-center bg-background">
		<CircleNotch className="size-6 animate-spin text-muted-foreground" />
	</div>
)

const lazyPage = (node: React.ReactNode) => (
	<Suspense fallback={<PageFallback />}>{node}</Suspense>
)

/** Root element: the auth provider lives inside the router. */
const Root = () => (
	<AuthContextProvider>
		<Outlet />
	</AuthContextProvider>
)

const router = createBrowserRouter([
	{
		element: <Root />,
		errorElement: <RouteErrorBoundary />,
		children: [
			{
				index: true,
				element: (
					<PublicOnlyRoute>
						<Login />
					</PublicOnlyRoute>
				)
			},
			// Public, no-auth pages: student self-registration & guest visitor log.
			{ path: 'register', element: lazyPage(<Register />) },
			{ path: 'visitor-checkin', element: <VisitorCheckIn /> },
			{
				element: <Layout />,
				children: [
					{
						path: 'dashboard',
						element: (
							<ProtectedRoute roles={['ADMIN']}>
								<Dashboard />
							</ProtectedRoute>
						)
					},
					{
						path: 'incident',
						element: (
							<ProtectedRoute>
								<Incident />
							</ProtectedRoute>
						)
					},
					{
						path: 'incidents',
						element: (
							<ProtectedRoute roles={['ADMIN']}>
								<IncidentBoard />
							</ProtectedRoute>
						)
					},
					{
						path: 'lost-item',
						element: (
							<ProtectedRoute>
								<LostItem />
							</ProtectedRoute>
						)
					},
					{
						path: 'found-item',
						element: (
							<ProtectedRoute>
								<FoundItem />
							</ProtectedRoute>
						)
					},
					{
						path: 'alert',
						element: (
							<ProtectedRoute roles={['ADMIN']}>
								<Alert />
							</ProtectedRoute>
						)
					},
					{
						path: 'inbox',
						element: (
							<ProtectedRoute>
								<Inbox />
							</ProtectedRoute>
						)
					},
					{
						path: 'visitor',
						element: (
							<ProtectedRoute roles={['ADMIN']}>
								<Visitor />
							</ProtectedRoute>
						)
					},
					{
						path: 'patrolling',
						element: (
							<ProtectedRoute roles={['ADMIN']}>
								<Patrolling />
							</ProtectedRoute>
						)
					},
					{
						path: 'registration',
						element: (
							<ProtectedRoute roles={['ADMIN']}>
								{lazyPage(<Registration />)}
							</ProtectedRoute>
						)
					},
					{
						path: 'profile',
						element: (
							<ProtectedRoute>
								<Profile />
							</ProtectedRoute>
						)
					},
					{ path: 'admin', element: <Navigate replace to="/dashboard" /> }
				]
			},
			{ path: '*', element: <Navigate replace to="/" /> }
		]
	}
])

ReactDOM.createRoot(document.getElementById('root')!).render(
	<React.StrictMode>
		<ThemeProvider>
			<RouterProvider router={router} />
			<Toaster />
		</ThemeProvider>
	</React.StrictMode>
)

import React from 'react'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import ReactDOM from 'react-dom/client'
import './index.css'
import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom'
import Login from './pages/Login.tsx'
import Registration from './pages/Registration.tsx'
import Layout from './Layout.tsx'
import Admin from './pages/Admin.tsx'
import Alert from './pages/Alert.tsx'
import Incident from './pages/Incident.tsx'
import LostItem from './pages/LostItem.tsx'
import Patrolling from './pages/Patrolling.tsx'
import Visitor from './pages/Visitor.tsx'
import Profile from './pages/Profile.tsx'
import { AuthContextProvider } from './context/auth.tsx'
import RouteErrorBoundary from './components/RouteErrorBoundary.tsx'

const router = createBrowserRouter([
	{
		path: '/',
		errorElement: <RouteErrorBoundary />,
		element: (
			<AuthContextProvider>
				<Login />
			</AuthContextProvider>
		)
	},
	{
		path: '/',
		errorElement: <RouteErrorBoundary />,
		element: <Layout />,
		children: [
			{
				path: 'admin',
				element: <Admin />
			},
			{
				path: 'registration',
				element: <Registration />
			},
			{
				path: 'register',
				element: <Navigate replace to='/registration' />
			},
			{
				path: 'alert',
				element: <Alert />
			},
			{
				path: 'incident',
				element: <Incident />
			},
			{
				path: 'lost-item',
				element: <LostItem />
			},
			{
				path: 'patrolling',
				element: <Patrolling />
			},
			{
				path: 'visitor',
				element: <Visitor />
			},
			{
				path: 'profile',
				element: <Profile />
			},
			{
				path: '*',
				element: <Navigate replace to='/' />
			}
		]
	},
	{
		path: '*',
		element: <Navigate replace to='/' />
	}
])

ReactDOM.createRoot(document.getElementById('root')!).render(
	<React.StrictMode>
		<ToastContainer />
		<RouterProvider router={router} />
	</React.StrictMode>
)

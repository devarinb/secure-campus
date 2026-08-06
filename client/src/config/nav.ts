import {
	BellRinging,
	SquaresFour,
	Package,
	ShieldCheck,
	Warning,
	User,
	IdentificationCard,
	UserPlus,
	MagnifyingGlass,
	ClipboardText,
	type Icon
} from '@phosphor-icons/react'
import type { Role } from '@/context/auth'

export type NavItem = {
	to: string
	label: string
	description: string
	icon: Icon
	/** Roles allowed to see/use this route. `undefined` = everyone. */
	roles?: Role[]
}

export type NavSection = {
	heading: string
	items: NavItem[]
}

export const navSections: NavSection[] = [
	{
		heading: 'Overview',
		items: [
			{
				to: '/dashboard',
				label: 'Dashboard',
				description: 'Campus security at a glance',
				icon: SquaresFour,
				roles: ['ADMIN']
			}
		]
	},
	{
		heading: 'Report',
		items: [
			{
				to: '/incident',
				label: 'Report Incident',
				description: 'Log a safety incident',
				icon: Warning
			},
			{
				to: '/lost-item',
				label: 'Lost & Found',
				description: 'Report a missing item',
				icon: Package
			},
			{
				to: '/found-item',
				label: 'Found Items',
				description: 'Report or browse found items',
				icon: MagnifyingGlass
			}
		]
	},
	{
		heading: 'Operations',
		items: [
			{
				to: '/alert',
				label: 'Broadcast Alert',
				description: 'Notify a group on campus',
				icon: BellRinging,
				roles: ['ADMIN']
			},
			{
				to: '/inbox',
				label: 'Alert Inbox',
				description: 'Alerts for your role',
				icon: ClipboardText
			},
			{
				to: '/incidents',
				label: 'Incidents Board',
				description: 'Manage all incidents',
				icon: Warning,
				roles: ['ADMIN']
			},
			{
				to: '/visitor',
				label: 'Visitor Log',
				description: 'Review visitor check-ins',
				icon: IdentificationCard,
				roles: ['ADMIN']
			},
			{
				to: '/patrolling',
				label: 'Patrol Roster',
				description: 'Assign guards to areas',
				icon: ShieldCheck,
				roles: ['ADMIN']
			},
			{
				to: '/registration',
				label: 'Register User',
				description: 'Onboard a campus member',
				icon: UserPlus,
				roles: ['ADMIN']
			}
		]
	},
	{
		heading: 'Account',
		items: [
			{
				to: '/profile',
				label: 'My Profile',
				description: 'Your details & activity',
				icon: User
			}
		]
	}
]

export const canAccess = (item: NavItem, role: Role | undefined): boolean =>
	!item.roles || (role !== undefined && item.roles.includes(role))

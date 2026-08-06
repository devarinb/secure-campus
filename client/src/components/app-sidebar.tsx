import {
	CaretUpDown,
	ShieldCheck,
	SidebarSimple,
	SignOut,
	User,
	X
} from '@phosphor-icons/react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthContext } from '@/context/auth'
import { canAccess, navSections } from '@/config/nav'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from '@/components/theme-toggle'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const initials = (name: string) =>
	name
		.split(' ')
		.map((p) => p[0])
		.filter(Boolean)
		.slice(0, 2)
		.join('')
		.toUpperCase()

function SidebarFooter({
	collapsed,
	onNavigate
}: {
	collapsed: boolean
	onNavigate?: () => void
}) {
	const navigate = useNavigate()
	const {
		state: { user },
		logOut
	} = useAuthContext()

	const menu = (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				{collapsed ? (
					<button
						className="grid place-items-center rounded-lg p-1 outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/40"
						aria-label="Account menu"
						title={user?.name}
					>
						<Avatar className="size-8">
							<AvatarFallback>
								{user ? initials(user.name) : <User className="size-4" />}
							</AvatarFallback>
						</Avatar>
					</button>
				) : (
					<button className="flex w-full items-center gap-2 rounded-lg p-2 text-left outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/40">
						<Avatar className="size-8 shrink-0">
							<AvatarFallback>
								{user ? initials(user.name) : <User className="size-4" />}
							</AvatarFallback>
						</Avatar>
						<span className="min-w-0 flex-1">
							<span className="block truncate text-sm font-medium leading-tight">
								{user?.name ?? 'Account'}
							</span>
							<span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
								{user?.role ?? '—'}
							</span>
						</span>
						<CaretUpDown className="size-4 shrink-0 text-muted-foreground" />
					</button>
				)}
			</DropdownMenuTrigger>
			<DropdownMenuContent
				side="top"
				align="start"
				className="w-60"
			>
				<DropdownMenuLabel className="flex flex-col gap-1 pb-2">
					<span className="truncate">{user?.name}</span>
					<span className="truncate text-xs font-normal text-muted-foreground">
						{user?.email}
					</span>
					{user && (
						<Badge variant="default" className="mt-1 w-fit">
							{user.role}
						</Badge>
					)}
				</DropdownMenuLabel>
				<DropdownMenuSeparator />
				<DropdownMenuItem
					onClick={() => {
						onNavigate?.()
						navigate('/profile')
					}}
				>
					<User /> My profile
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem
					onClick={() => logOut()}
					className="text-destructive focus:text-destructive [&_svg]:text-destructive"
				>
					<SignOut /> Sign out
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	)

	return (
		<div
			className={cn(
				'border-t border-sidebar-border p-3',
				collapsed && 'flex flex-col items-center gap-2 px-2'
			)}
		>
			{collapsed ? (
				<>
					{menu}
					<ThemeToggle />
				</>
			) : (
				<div className="flex items-center gap-1">
					<div className="min-w-0 flex-1">{menu}</div>
					<ThemeToggle />
				</div>
			)}
		</div>
	)
}

function SidebarContent({
	onNavigate,
	onToggle,
	collapsed = false
}: {
	onNavigate?: () => void
	onToggle?: () => void
	collapsed?: boolean
}) {
	const {
		state: { user }
	} = useAuthContext()

	return (
		<div className="flex h-full flex-col">
			{/* Brand + collapse toggle */}
			<div
				className={cn(
					'flex h-16 items-center',
					collapsed ? 'justify-center px-2' : 'gap-3 px-5'
				)}
			>
				{!collapsed && (
					<>
						<div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
							<ShieldCheck className="size-5" weight="fill" />
						</div>
						<div className="leading-tight">
							<p className="text-sm font-semibold tracking-tight">
								Secure Campus
							</p>
							<p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
								Safety Ops
							</p>
						</div>
					</>
				)}

				{onToggle && (
					<Button
						variant="ghost"
						size="icon"
						onClick={onToggle}
						aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
						title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
						className={cn(
							'text-muted-foreground hover:text-foreground',
							!collapsed && 'ml-auto'
						)}
					>
						<SidebarSimple className="size-5" />
					</Button>
				)}
			</div>

			{/* Navigation */}
			<nav
				className={cn(
					'flex-1 space-y-6 overflow-y-auto py-4',
					collapsed ? 'px-2' : 'px-3'
				)}
			>
				{navSections.map((section) => {
					const items = section.items.filter((item) =>
						canAccess(item, user?.role)
					)
					if (items.length === 0) return null

					return (
						<div key={section.heading}>
							{collapsed ? (
								<div className="mx-2 mb-2 border-t border-sidebar-border" />
							) : (
								<p className="px-3 pb-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground/70">
									{section.heading}
								</p>
							)}
							<ul className="space-y-1">
								{items.map((item) => (
									<li key={item.to}>
										<NavLink
											to={item.to}
											onClick={onNavigate}
											title={collapsed ? item.label : undefined}
											className={({ isActive }) =>
												cn(
													'group relative flex items-center rounded-lg text-sm font-medium transition-colors',
													collapsed
														? 'justify-center px-2 py-2.5'
														: 'gap-3 px-3 py-2',
													isActive
														? 'bg-sidebar-accent text-sidebar-accent-foreground before:absolute before:left-0 before:top-1/2 before:h-4 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:bg-primary'
														: 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground'
												)
											}
										>
											{({ isActive }) => (
												<>
													<item.icon
														className={cn(
															'size-[1.15rem] shrink-0 transition-colors',
															isActive
																? 'text-primary'
																: 'text-muted-foreground group-hover:text-foreground'
														)}
														weight={isActive ? 'fill' : 'regular'}
													/>
													{!collapsed && item.label}
												</>
											)}
										</NavLink>
									</li>
								))}
							</ul>
						</div>
					)
				})}
			</nav>

			{/* Account + theme */}
			<SidebarFooter collapsed={collapsed} onNavigate={onNavigate} />
		</div>
	)
}

/** Desktop sidebar — fixed, collapsible to an icon rail at ≥ lg. */
export function DesktopSidebar({
	collapsed,
	onToggle
}: {
	collapsed: boolean
	onToggle: () => void
}) {
	return (
		<aside
			className={cn(
				'fixed inset-y-0 left-0 z-30 hidden border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-out lg:block',
				collapsed ? 'w-16' : 'w-64'
			)}
		>
			<SidebarContent collapsed={collapsed} onToggle={onToggle} />
		</aside>
	)
}

/** Mobile sidebar — slide-over drawer (always full width). */
export function MobileSidebar({
	open,
	onClose
}: {
	open: boolean
	onClose: () => void
}) {
	return (
		<div
			className={cn(
				'fixed inset-0 z-50 lg:hidden',
				open ? 'pointer-events-auto' : 'pointer-events-none'
			)}
			aria-hidden={!open}
		>
			{/* Scrim */}
			<div
				onClick={onClose}
				className={cn(
					'absolute inset-0 bg-foreground/40 backdrop-blur-sm transition-opacity duration-200',
					open ? 'opacity-100' : 'opacity-0'
				)}
			/>
			{/* Panel */}
			<div
				className={cn(
					'absolute inset-y-0 left-0 w-72 max-w-[85%] border-r border-sidebar-border bg-sidebar shadow-xl transition-transform duration-200 ease-out',
					open ? 'translate-x-0' : '-translate-x-full'
				)}
			>
				<Button
					variant="ghost"
					size="icon"
					onClick={onClose}
					aria-label="Close menu"
					className="absolute right-2 top-3 z-10 text-muted-foreground"
				>
					<X className="size-5" />
				</Button>
				<SidebarContent onNavigate={onClose} />
			</div>
		</div>
	)
}

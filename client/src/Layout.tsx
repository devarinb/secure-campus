import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { DesktopSidebar, MobileSidebar } from '@/components/app-sidebar'
import { Topbar } from '@/components/app-topbar'
import { cn } from '@/lib/utils'

const COLLAPSE_KEY = 'secure-campus-sidebar-collapsed'

const Layout = () => {
	const { pathname } = useLocation()
	const [mobileOpen, setMobileOpen] = useState(false)
	const [collapsed, setCollapsed] = useState(
		() => localStorage.getItem(COLLAPSE_KEY) === 'true'
	)

	useEffect(() => {
		localStorage.setItem(COLLAPSE_KEY, String(collapsed))
	}, [collapsed])

	return (
		<div className="min-h-screen bg-background">
			<DesktopSidebar
				collapsed={collapsed}
				onToggle={() => setCollapsed((c) => !c)}
			/>
			<MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />

			<div
				className={cn(
					'transition-[padding] duration-200 ease-out',
					collapsed ? 'lg:pl-16' : 'lg:pl-64'
				)}
			>
				<Topbar onMenu={() => setMobileOpen(true)} />
				<main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
					{/* Re-keying on route change replays the entrance animation. */}
					<div key={pathname} className="animate-fade-up">
						<Outlet />
					</div>
				</main>
			</div>
		</div>
	)
}

export default Layout

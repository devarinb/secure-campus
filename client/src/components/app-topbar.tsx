
import { List } from '@phosphor-icons/react'
import { useLocation } from 'react-router-dom'
import { navSections } from '@/config/nav'
import { Button } from '@/components/ui/button'

function usePageTitle() {
	const { pathname } = useLocation()
	const all = navSections.flatMap((s) => s.items)
	const match = all.find((i) => i.to === pathname)
	return match?.label ?? 'Secure Campus'
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
	const title = usePageTitle()

	return (
		<header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6">
			{/* Mobile: open drawer */}
			<Button
				variant="ghost"
				size="icon"
				className="lg:hidden"
				onClick={onMenu}
				aria-label="Open menu"
			>
				<List className="size-5" />
			</Button>

			<h1 className="text-base font-semibold tracking-tight lg:ml-1">
				{title}
			</h1>


		</header>
	)
}

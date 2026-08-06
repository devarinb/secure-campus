import { useEffect, useState } from 'react'
import { BellRinging, ClipboardText, MagnifyingGlass } from '@phosphor-icons/react'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

type Alert = {
	id: string
	name: string
	message: string
	role: string
	createdAt: string
}

const Inbox = () => {
	const [alerts, setAlerts] = useState<Alert[]>([])
	const [loading, setLoading] = useState(true)
	const [q, setQ] = useState('')
	const [page, setPage] = useState(1)
	const [totalPages, setTotalPages] = useState(1)

	const fetchInbox = (search = q, p = 1) => {
		setLoading(true)
		const params = new URLSearchParams({ page: String(p), limit: '10' })
		if (search) params.set('q', search)
		api<{ data: Alert[]; pagination: { totalPages: number } }>(
			`/api/alert/inbox?${params.toString()}`
		).then(({ ok, data }) => {
			if (ok) {
				if (Array.isArray(data)) {
					setAlerts(data as unknown as Alert[])
					setTotalPages(1)
				} else {
					const d = data as { data: Alert[]; pagination: { totalPages: number } }
					setAlerts(d.data ?? [])
					setTotalPages(d.pagination?.totalPages ?? 1)
				}
			}
			setLoading(false)
		})
	}

	useEffect(() => {
		fetchInbox('', 1)
	}, [])

	return (
		<div className="mx-auto max-w-3xl">
			<PageHeader
				icon={ClipboardText}
				title="Alert Inbox"
				description="Alerts broadcast to your role. Stay informed."
			/>

			<form
				onSubmit={(e) => {
					e.preventDefault()
					setPage(1)
					fetchInbox(q, 1)
				}}
				className="mb-4 flex gap-2"
			>
				<Input
					placeholder="Search alerts…"
					value={q}
					onChange={(e) => setQ(e.target.value)}
				/>
				<Button type="submit" variant="outline">
					<MagnifyingGlass className="size-4" /> Search
				</Button>
			</form>

			{loading ? (
				<div className="space-y-3">
					{Array.from({ length: 3 }).map((_, i) => (
						<Skeleton key={i} className="h-28 w-full rounded-xl" />
					))}
				</div>
			) : alerts.length === 0 ? (
				<Card>
					<CardContent className="py-12 text-center text-muted-foreground">
						<BellRinging className="mx-auto size-8 opacity-40" />
						<p className="mt-3 text-sm">No alerts for your role yet.</p>
					</CardContent>
				</Card>
			) : (
				<>
					<div className="space-y-3">
						{alerts.map((a) => (
							<Card key={a.id}>
								<CardHeader className="pb-2">
									<CardTitle className="flex items-center justify-between text-base">
										<span>{a.name}</span>
										<Badge variant="secondary">{a.role}</Badge>
									</CardTitle>
									<p className="text-xs text-muted-foreground">
										{new Date(a.createdAt).toLocaleString('en-IN', {
											day: '2-digit',
											month: 'short',
											year: 'numeric',
											hour: '2-digit',
											minute: '2-digit'
										})}
									</p>
								</CardHeader>
								<CardContent>
									<p className="text-sm leading-relaxed text-muted-foreground">{a.message}</p>
								</CardContent>
							</Card>
						))}
					</div>
					{totalPages > 1 && (
						<div className="mt-6 flex items-center justify-center gap-2">
							<Button
								variant="outline"
								size="sm"
								disabled={page <= 1}
								onClick={() => {
									const p = page - 1
									setPage(p)
									fetchInbox(q, p)
								}}
							>
								Previous
							</Button>
							<span className="text-sm text-muted-foreground">
								Page {page} of {totalPages}
							</span>
							<Button
								variant="outline"
								size="sm"
								disabled={page >= totalPages}
								onClick={() => {
									const p = page + 1
									setPage(p)
									fetchInbox(q, p)
								}}
							>
								Next
							</Button>
						</div>
					)}
				</>
			)}
		</div>
	)
}

export default Inbox

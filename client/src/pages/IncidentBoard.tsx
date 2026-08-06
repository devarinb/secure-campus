import { useEffect, useState } from 'react'
import { CircleNotch, MagnifyingGlass, Warning } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/page-header'
import { Badge, type BadgeProps } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from '@/components/ui/table'

type IncidentStatus = 'OPEN' | 'INVESTIGATING' | 'RESOLVED'
type Incident = {
	id: string
	name: string
	description: string
	status: IncidentStatus
	createdAt: string
	submitter: { id: string; name: string; email: string }
}

const STATUSES: (IncidentStatus | 'ALL')[] = ['ALL', 'OPEN', 'INVESTIGATING', 'RESOLVED']
const statusVariant: Record<IncidentStatus, BadgeProps['variant']> = {
	OPEN: 'warning',
	INVESTIGATING: 'default',
	RESOLVED: 'success'
}

const IncidentBoard = () => {
	const [incidents, setIncidents] = useState<Incident[]>([])
	const [loading, setLoading] = useState(true)
	const [statusFilter, setStatusFilter] = useState<string>('ALL')
	const [q, setQ] = useState('')
	const [pendingId, setPendingId] = useState<string | null>(null)

	const fetchIncidents = (s = statusFilter, search = q) => {
		setLoading(true)
		const params = new URLSearchParams({ page: '1', limit: '50' })
		if (s && s !== 'ALL') params.set('status', s)
		if (search) params.set('q', search)
		api<{ data: Incident[] }>(`/api/incident?${params.toString()}`).then(({ ok, data }) => {
			if (ok) {
				const list = Array.isArray(data) ? data : (data as { data: Incident[] }).data ?? []
				setIncidents(list as Incident[])
			}
			setLoading(false)
		})
	}

	useEffect(() => {
		fetchIncidents()
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	const updateStatus = async (id: string, status: IncidentStatus) => {
		setPendingId(id)
		const { ok } = await api(`/api/incident/${id}/status`, {
			method: 'PATCH',
			body: JSON.stringify({ status })
		})
		setPendingId(null)
		if (ok) {
			setIncidents((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)))
			toast.success(`Incident marked as ${status}.`)
		} else {
			toast.error('Failed to update status.')
		}
	}

	return (
		<div>
			<PageHeader
				icon={Warning}
				title="Incidents Board"
				description="Review all reported incidents and update their status."
			/>

			<div className="mb-4 flex flex-wrap gap-2">
				<div className="flex gap-1 rounded-lg border bg-muted/30 p-1">
					{STATUSES.map((s) => (
						<Button
							key={s}
							variant={statusFilter === s ? 'secondary' : 'ghost'}
							size="sm"
							onClick={() => {
								setStatusFilter(s)
								fetchIncidents(s, q)
							}}
						>
							{s === 'ALL' ? 'All' : s}
						</Button>
					))}
				</div>
				<form
					onSubmit={(e) => {
						e.preventDefault()
						fetchIncidents(statusFilter, q)
					}}
					className="flex flex-1 gap-2 sm:max-w-sm"
				>
					<Input
						placeholder="Search incidents…"
						value={q}
						onChange={(e) => setQ(e.target.value)}
					/>
					<Button type="submit" variant="outline" size="sm">
						<MagnifyingGlass className="size-4" />
					</Button>
				</form>
			</div>

			<Card>
				<CardContent className="px-0 sm:px-2">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead className="pl-6">Title</TableHead>
								<TableHead>Description</TableHead>
								<TableHead>Reporter</TableHead>
								<TableHead>Status</TableHead>
								<TableHead className="pr-6">Change</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{loading ? (
								Array.from({ length: 4 }).map((_, i) => (
									<TableRow key={i}>
										{Array.from({ length: 5 }).map((__, j) => (
											<TableCell key={j} className="first:pl-6 last:pr-6">
												<Skeleton className="h-4 w-full max-w-[140px]" />
											</TableCell>
										))}
									</TableRow>
								))
							) : incidents.length === 0 ? (
								<TableRow>
									<TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
										No incidents found.
									</TableCell>
								</TableRow>
							) : (
								incidents.map((inc) => (
									<TableRow key={inc.id}>
										<TableCell className="pl-6 font-medium">{inc.name}</TableCell>
										<TableCell className="max-w-sm truncate text-muted-foreground">
											{inc.description}
										</TableCell>
										<TableCell className="text-sm">{inc.submitter?.name ?? '—'}</TableCell>
										<TableCell>
											<Badge variant={statusVariant[inc.status]}>{inc.status}</Badge>
										</TableCell>
										<TableCell className="pr-6">
											{pendingId === inc.id ? (
												<CircleNotch className="size-4 animate-spin" />
											) : (
												<Select
													value={inc.status}
													onValueChange={(v) => updateStatus(inc.id, v as IncidentStatus)}
												>
													<SelectTrigger className="h-8 w-[150px]">
														<SelectValue />
													</SelectTrigger>
													<SelectContent>
														<SelectItem value="OPEN">Open</SelectItem>
														<SelectItem value="INVESTIGATING">Investigating</SelectItem>
														<SelectItem value="RESOLVED">Resolved</SelectItem>
													</SelectContent>
												</Select>
											)}
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</CardContent>
			</Card>
		</div>
	)
}

export default IncidentBoard

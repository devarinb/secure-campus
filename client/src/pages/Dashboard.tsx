import { useEffect, useState } from 'react'
import {
	CircleNotch,
	Check,
	SquaresFour,
	UserGear,
	Warning,
	IdentificationCard,
	Users,
	type Icon
} from '@phosphor-icons/react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/page-header'
import { Badge, type BadgeProps } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from '@/components/ui/table'
import type { Role } from '@/context/auth'

type User = {
	id: string
	name: string
	email: string
	phoneNumber: string
	createdAt: string
	role: Role
	approved: boolean
}

const roleVariant: Record<Role, BadgeProps['variant']> = {
	ADMIN: 'default',
	GUARD: 'warning',
	FACULTY: 'secondary',
	STUDENT: 'outline'
}

const formatDate = (iso: string) =>
	new Date(iso).toLocaleDateString('en-IN', {
		day: '2-digit',
		month: 'short',
		year: 'numeric'
	})

function StatCard({
	icon: Icon,
	label,
	value,
	loading,
	accent
}: {
	icon: Icon
	label: string
	value: number
	loading: boolean
	accent: string
}) {
	return (
		<Card className="relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
			{/* Soft accent wash bleeding in from the icon corner. */}
			<div
				aria-hidden
				className="pointer-events-none absolute inset-0"
				style={{
					background: `radial-gradient(220px circle at 100% 0%, color-mix(in oklab, ${accent} 9%, transparent), transparent)`
				}}
			/>
			<CardContent className="relative flex items-center justify-between p-5">
				<div>
					<p className="text-sm text-muted-foreground">{label}</p>
					{loading ? (
						<Skeleton className="mt-2 h-9 w-16" />
					) : (
						<p className="mt-1 font-mono text-3xl font-semibold tabular-nums">
							{value}
						</p>
					)}
				</div>
				<div
					className="grid size-12 place-items-center rounded-xl"
					style={{
						backgroundColor: `color-mix(in oklab, ${accent} 14%, transparent)`,
						color: accent
					}}
				>
					<Icon className="size-6" />
				</div>
			</CardContent>
		</Card>
	)
}

const Dashboard = () => {
	const [users, setUsers] = useState<User[]>([])
	const [incidentCount, setIncidentCount] = useState(0)
	const [visitorCount, setVisitorCount] = useState(0)
	const [loading, setLoading] = useState(true)
	const [approvingId, setApprovingId] = useState<string | null>(null)

	const unwrap = <T,>(data: unknown): T[] => {
		if (Array.isArray(data)) return data as T[]
		if (data && typeof data === 'object' && 'data' in data)
			return (data as { data: T[] }).data ?? []
		return []
	}

	useEffect(() => {
		let active = true
		Promise.all([
			api<unknown>('/api/users?limit=100'),
			api<unknown>('/api/incident/open-incidents'),
			api<unknown>('/api/visitor?limit=1')
		]).then(([u, i, v]) => {
			if (!active) return
			if (u.ok) setUsers(unwrap<User>(u.data))
			if (i.ok) setIncidentCount(unwrap<unknown>(i.data).length)
			if (v.ok) {
				const pag = v.data as { pagination?: { total: number } }
				if (pag?.pagination?.total != null) setVisitorCount(pag.pagination.total)
				else setVisitorCount(unwrap<unknown>(v.data).length)
			}
			setLoading(false)
		})
		return () => {
			active = false
		}
	}, [])

	const pending = users.filter((u) => !u.approved)

	const approve = async (id: string) => {
		setApprovingId(id)
		const { ok } = await api(`/api/users/${id}/approve`, { method: 'PATCH' })
		setApprovingId(null)
		if (ok) {
			setUsers((prev) =>
				prev.map((u) => (u.id === id ? { ...u, approved: true } : u))
			)
			toast.success('Account approved.')
		} else {
			toast.error('Could not approve account. Try again.')
		}
	}

	return (
		<div>
			<PageHeader
				icon={SquaresFour}
				title="Dashboard"
				description="A real-time snapshot of campus safety operations."
			/>

			<div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<StatCard
					icon={Users}
					label="Total members"
					value={users.length}
					loading={loading}
					accent="var(--chart-1)"
				/>
				<StatCard
					icon={Warning}
					label="Open incidents"
					value={incidentCount}
					loading={loading}
					accent="var(--chart-2)"
				/>
				<StatCard
					icon={IdentificationCard}
					label="Visitors logged"
					value={visitorCount}
					loading={loading}
					accent="var(--chart-3)"
				/>
			</div>

			{/* Pending approvals */}
			{!loading && pending.length > 0 && (
				<Card className="mt-6 border-[var(--warning)]/30">
					<CardHeader>
						<CardTitle className="flex items-center gap-2 text-base">
							<UserGear className="size-[1.15rem] text-[var(--warning)]" />
							Pending approvals
							<Badge variant="warning">{pending.length}</Badge>
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-2 pt-0">
						{pending.map((u) => (
							<div
								key={u.id}
								className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/30 px-4 py-3"
							>
								<div className="min-w-0">
									<p className="truncate text-sm font-medium">{u.name}</p>
									<p className="truncate text-xs text-muted-foreground">
										{u.email} · requested {formatDate(u.createdAt)}
									</p>
								</div>
								<Button
									size="sm"
									onClick={() => approve(u.id)}
									disabled={approvingId === u.id}
								>
									{approvingId === u.id ? (
										<CircleNotch className="size-4 animate-spin" />
									) : (
										<Check className="size-4" />
									)}
									Approve
								</Button>
							</div>
						))}
					</CardContent>
				</Card>
			)}

			<Card className="mt-6">
				<CardHeader>
					<CardTitle className="text-base">Campus directory</CardTitle>
				</CardHeader>
				<CardContent className="px-0 sm:px-2">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead className="pl-6">Name</TableHead>
								<TableHead>Email</TableHead>
								<TableHead>Role</TableHead>
								<TableHead>Status</TableHead>
								<TableHead className="pr-6">Joined</TableHead>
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
							) : users.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={5}
										className="py-10 text-center text-muted-foreground"
									>
										No members registered yet.
									</TableCell>
								</TableRow>
							) : (
								users.map((u) => (
									<TableRow key={u.id}>
										<TableCell className="pl-6 font-medium">{u.name}</TableCell>
										<TableCell className="text-muted-foreground">
											{u.email}
										</TableCell>
										<TableCell>
											<Badge variant={roleVariant[u.role]}>{u.role}</Badge>
										</TableCell>
										<TableCell>
											{u.approved ? (
												<Badge variant="success">Approved</Badge>
											) : (
												<Badge variant="warning">Pending</Badge>
											)}
										</TableCell>
										<TableCell className="pr-6 text-muted-foreground">
											{formatDate(u.createdAt)}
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

export default Dashboard

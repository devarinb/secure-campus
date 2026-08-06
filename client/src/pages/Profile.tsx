import { useEffect, useState } from 'react'
import {
	CalendarBlank,
	MapPin,
	Phone,
	User as UserIcon,
	UserCircle
} from '@phosphor-icons/react'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/page-header'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge, type BadgeProps } from '@/components/ui/badge'
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle
} from '@/components/ui/card'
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

type IncidentStatus = 'OPEN' | 'INVESTIGATING' | 'RESOLVED'

type Incident = {
	id: string
	name: string
	description: string
	status: IncidentStatus
}

type LostItem = {
	id: string
	name: string
	description: string
}

type FoundItem = { id: string; description: string }

type Me = {
	id: string
	name: string
	email: string
	phoneNumber: string
	gender: string
	dateOfBirth: string
	streetAddress1: string
	streetAddress2?: string | null
	city: string
	state: string
	pincode: string
	role: Role
	Incident: Incident[]
	LostItem: LostItem[]
	FoundItem?: FoundItem[]
}

const statusVariant: Record<IncidentStatus, BadgeProps['variant']> = {
	OPEN: 'warning',
	INVESTIGATING: 'default',
	RESOLVED: 'success'
}

const prettyGender = (g: string) =>
	({
		MALE: 'Male',
		FEMALE: 'Female',
		PREFER_NOT_TO_SAY: 'Prefer not to say'
	})[g] ?? g

const initials = (name: string) =>
	name
		.split(' ')
		.map((p) => p[0])
		.filter(Boolean)
		.slice(0, 2)
		.join('')
		.toUpperCase()

function DetailRow({
	icon: Icon,
	label,
	value
}: {
	icon: typeof Phone
	label: string
	value: string
}) {
	return (
		<div className="flex items-start gap-3 py-3">
			<Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
			<div>
				<p className="text-xs uppercase tracking-wide text-muted-foreground">
					{label}
				</p>
				<p className="text-sm font-medium">{value || '—'}</p>
			</div>
		</div>
	)
}

const Profile = () => {
	const [user, setUser] = useState<Me | null>(null)
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		api<Me>('/api/auth/me').then(({ ok, data }) => {
			if (ok) setUser(data)
			setLoading(false)
		})
	}, [])

	if (loading) {
		return (
			<div className="mx-auto max-w-4xl">
				<PageHeader icon={UserCircle} title="My Profile" />
				<Skeleton className="h-40 w-full rounded-xl" />
			</div>
		)
	}

	if (!user) {
		return (
			<div className="mx-auto max-w-4xl">
				<PageHeader icon={UserCircle} title="My Profile" />
				<Card>
					<CardContent className="py-12 text-center text-muted-foreground">
						Could not load your profile. Please sign in again.
					</CardContent>
				</Card>
			</div>
		)
	}

	const address = [
		user.streetAddress1,
		user.streetAddress2,
		user.city,
		user.state,
		user.pincode
	]
		.filter(Boolean)
		.join(', ')

	return (
		<div className="mx-auto max-w-4xl space-y-6">
			<PageHeader
				icon={UserCircle}
				title="My Profile"
				description="Your account details and reported activity."
			/>

			{/* Identity */}
			<Card>
				<CardContent className="flex flex-col items-center gap-4 p-6 sm:flex-row sm:items-center">
					<Avatar className="size-16 text-lg">
						<AvatarFallback>{initials(user.name)}</AvatarFallback>
					</Avatar>
					<div className="text-center sm:text-left">
						<div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
							<h3 className="text-lg font-semibold">{user.name}</h3>
							<Badge>{user.role}</Badge>
						</div>
						<p className="mt-0.5 text-sm text-muted-foreground">{user.email}</p>
					</div>
				</CardContent>
			</Card>

			{/* Details */}
			<Card>
				<CardHeader>
					<CardTitle className="text-base">Personal details</CardTitle>
				</CardHeader>
				<CardContent className="grid gap-x-8 sm:grid-cols-2 [&>*]:border-b [&>*]:border-border/60 last:[&>*]:border-0">
					<DetailRow icon={Phone} label="Phone" value={user.phoneNumber} />
					<DetailRow
						icon={UserIcon}
						label="Gender"
						value={prettyGender(user.gender)}
					/>
					<DetailRow
						icon={CalendarBlank}
						label="Date of birth"
						value={new Date(user.dateOfBirth).toLocaleDateString('en-IN', {
							day: '2-digit',
							month: 'short',
							year: 'numeric'
						})}
					/>
					<DetailRow icon={MapPin} label="Address" value={address} />
				</CardContent>
			</Card>

			{/* Reported incidents */}
			<Card>
				<CardHeader>
					<CardTitle className="text-base">
						Reported incidents
						<span className="ml-2 font-mono text-sm font-normal text-muted-foreground">
							{user.Incident.length}
						</span>
					</CardTitle>
				</CardHeader>
				<CardContent className="px-0 sm:px-2">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead className="pl-6">Title</TableHead>
								<TableHead>Description</TableHead>
								<TableHead className="pr-6">Status</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{user.Incident.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={3}
										className="py-10 text-center text-muted-foreground"
									>
										You haven't reported any incidents.
									</TableCell>
								</TableRow>
							) : (
								user.Incident.map((i) => (
									<TableRow key={i.id}>
										<TableCell className="pl-6 font-medium">{i.name}</TableCell>
										<TableCell className="max-w-md text-muted-foreground">
											{i.description}
										</TableCell>
										<TableCell className="pr-6">
											<Badge variant={statusVariant[i.status]}>
												{i.status}
											</Badge>
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</CardContent>
			</Card>

			{/* Reported lost items */}
			<Card>
				<CardHeader>
					<CardTitle className="text-base">
						Reported lost items
						<span className="ml-2 font-mono text-sm font-normal text-muted-foreground">
							{user.LostItem.length}
						</span>
					</CardTitle>
				</CardHeader>
				<CardContent className="px-0 sm:px-2">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead className="pl-6">Item</TableHead>
								<TableHead className="pr-6">Description</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{user.LostItem.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={2}
										className="py-10 text-center text-muted-foreground"
									>
										You haven't reported any lost items.
									</TableCell>
								</TableRow>
							) : (
								user.LostItem.map((item) => (
									<TableRow key={item.id}>
										<TableCell className="pl-6 font-medium">
											{item.name}
										</TableCell>
										<TableCell className="pr-6 text-muted-foreground">
											{item.description}
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</CardContent>
			</Card>

			{/* Reported found items */}
			<Card>
				<CardHeader>
					<CardTitle className="text-base">
						Reported found items
						<span className="ml-2 font-mono text-sm font-normal text-muted-foreground">
							{user.FoundItem?.length ?? 0}
						</span>
					</CardTitle>
				</CardHeader>
				<CardContent className="px-0 sm:px-2">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead className="pl-6">Description</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{!user.FoundItem || user.FoundItem.length === 0 ? (
								<TableRow>
									<TableCell className="py-10 text-center text-muted-foreground">
										You haven't reported any found items.
									</TableCell>
								</TableRow>
							) : (
								user.FoundItem.map((item) => (
									<TableRow key={item.id}>
										<TableCell className="pl-6 pr-6 text-sm">
											{item.description}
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

export default Profile

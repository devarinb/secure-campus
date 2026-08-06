import { FormEvent, useEffect, useState } from 'react'
import {
	CircleNotch,
	MagnifyingGlass,
	PaperPlaneTilt,
	ShieldCheck
} from '@phosphor-icons/react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select'
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from '@/components/ui/table'

type Guard = { id: string; email: string; name: string; role: string }
type Patrol = {
	id: string
	area: string
	startDate: string
	endDate: string
	user: { id: string; name: string; email: string }
}

const Patrolling = () => {
	const [guards, setGuards] = useState<Guard[]>([])
	const [area, setArea] = useState('')
	const [guard, setGuard] = useState('')
	const [startDate, setStartDate] = useState('')
	const [endDate, setEndDate] = useState('')
	const [submitting, setSubmitting] = useState(false)
	const [patrols, setPatrols] = useState<Patrol[]>([])
	const [patrolLoading, setPatrolLoading] = useState(true)
	const [guardSearch, setGuardSearch] = useState('')

	const fetchGuards = (search = guardSearch) => {
		const params = new URLSearchParams({ limit: '50' })
		if (search) params.set('q', search)
		api<unknown>(`/api/guard?${params.toString()}`).then(({ ok, data }) => {
			if (!ok) return
			if (Array.isArray(data)) setGuards(data as Guard[])
			else setGuards((data as { data: Guard[] }).data ?? [])
		})
	}

	const fetchPatrols = () => {
		setPatrolLoading(true)
		api<unknown>('/api/guard/patrols?limit=50').then(({ ok, data }) => {
			if (ok) {
				if (Array.isArray(data)) setPatrols(data as Patrol[])
				else setPatrols((data as { data: Patrol[] }).data ?? [])
			}
			setPatrolLoading(false)
		})
	}

	useEffect(() => {
		fetchGuards('')
		fetchPatrols()
	}, [])

	const submit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault()
		if (!guard) {
			toast.error('Please select a guard to assign.')
			return
		}
		if (endDate < startDate) {
			toast.error('End date must be on or after the start date.')
			return
		}
		setSubmitting(true)
		const { ok, status } = await api('/api/guard/assign-post', {
			method: 'POST',
			body: JSON.stringify({ area, guard, startDate, endDate })
		})
		setSubmitting(false)
		if (ok && status === 201) {
			toast.success('Guard assigned to patrol successfully.')
			setArea('')
			setGuard('')
			setStartDate('')
			setEndDate('')
			fetchPatrols()
		} else {
			toast.error('Please check your inputs & try again.')
		}
	}

	return (
		<div className="mx-auto max-w-4xl space-y-8">
			<PageHeader
				icon={ShieldCheck}
				title="Patrol Roster"
				description="Schedule guards and review upcoming assignments."
			/>

			<Card>
				<CardHeader>
					<CardTitle className="text-base">Assign a patrol</CardTitle>
				</CardHeader>
				<CardContent>
					<form onSubmit={submit} className="space-y-5">
						<div className="space-y-2">
							<Label htmlFor="patrol-area">Patrol area</Label>
							<Input
								id="patrol-area"
								placeholder="e.g. North gate, Library block"
								required
								value={area}
								onChange={(e) => setArea(e.target.value)}
							/>
						</div>

						<div className="space-y-2">
							<Label>Assigned guard</Label>
							<div className="flex gap-2">
								<Input
									placeholder="Search guards…"
									value={guardSearch}
									onChange={(e) => setGuardSearch(e.target.value)}
									className="max-w-[200px]"
								/>
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() => fetchGuards(guardSearch)}
								>
									<MagnifyingGlass className="size-4" />
								</Button>
							</div>
							<Select value={guard} onValueChange={setGuard}>
								<SelectTrigger>
									<SelectValue placeholder="Select a guard" />
								</SelectTrigger>
								<SelectContent>
									{guards.length === 0 ? (
										<div className="px-2 py-6 text-center text-sm text-muted-foreground">
											No guards registered yet.
										</div>
									) : (
										guards.map((g) => (
											<SelectItem key={g.id} value={g.id}>
												{g.name}
											</SelectItem>
										))
									)}
								</SelectContent>
							</Select>
						</div>

						<div className="grid gap-5 sm:grid-cols-2">
							<div className="space-y-2">
								<Label htmlFor="start-date">Start date</Label>
								<Input
									id="start-date"
									type="date"
									required
									value={startDate}
									onChange={(e) => setStartDate(e.target.value)}
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="end-date">End date</Label>
								<Input
									id="end-date"
									type="date"
									required
									value={endDate}
									onChange={(e) => setEndDate(e.target.value)}
								/>
							</div>
						</div>

						<div className="flex justify-end">
							<Button type="submit" disabled={submitting}>
								{submitting ? (
									<CircleNotch className="size-4 animate-spin" />
								) : (
									<PaperPlaneTilt className="size-4" />
								)}
								Assign patrol
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className="text-base">Upcoming patrols</CardTitle>
				</CardHeader>
				<CardContent className="px-0 sm:px-2">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead className="pl-6">Area</TableHead>
								<TableHead>Guard</TableHead>
								<TableHead>Start</TableHead>
								<TableHead className="pr-6">End</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{patrolLoading ? (
								Array.from({ length: 3 }).map((_, i) => (
									<TableRow key={i}>
										{Array.from({ length: 4 }).map((__, j) => (
											<TableCell key={j} className="first:pl-6 last:pr-6">
												<Skeleton className="h-4 w-full max-w-[120px]" />
											</TableCell>
										))}
									</TableRow>
								))
							) : patrols.length === 0 ? (
								<TableRow>
									<TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
										No patrols scheduled yet.
									</TableCell>
								</TableRow>
							) : (
								patrols.map((p) => (
									<TableRow key={p.id}>
										<TableCell className="pl-6 font-medium">{p.area}</TableCell>
										<TableCell className="text-muted-foreground">{p.user?.name ?? '—'}</TableCell>
										<TableCell className="text-muted-foreground">
											{new Date(p.startDate).toLocaleDateString('en-IN')}
										</TableCell>
										<TableCell className="pr-6 text-muted-foreground">
											{new Date(p.endDate).toLocaleDateString('en-IN')}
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

export default Patrolling

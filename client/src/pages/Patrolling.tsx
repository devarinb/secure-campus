import { FormEvent, useEffect, useState } from 'react'
import { CircleNotch, PaperPlaneTilt, ShieldCheck } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select'

type Guard = {
	id: string
	email: string
	name: string
	role: 'ADMIN' | 'STUDENT' | 'FACULTY' | 'GUARD'
}

const Patrolling = () => {
	const [guards, setGuards] = useState<Guard[]>([])
	const [area, setArea] = useState('')
	const [guard, setGuard] = useState('')
	const [startDate, setStartDate] = useState('')
	const [endDate, setEndDate] = useState('')
	const [submitting, setSubmitting] = useState(false)

	useEffect(() => {
		api<Guard[]>('/api/guard').then(({ ok, data }) => {
			if (ok && Array.isArray(data)) setGuards(data)
		})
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
		} else {
			toast.error('Please check your inputs & try again.')
		}
	}

	return (
		<div className="mx-auto max-w-2xl">
			<PageHeader
				icon={ShieldCheck}
				title="Assign a Patrol"
				description="Schedule a security guard to patrol a specific area."
			/>

			<Card>
				<CardContent className="pt-6">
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
		</div>
	)
}

export default Patrolling

import { FormEvent, useState } from 'react'
import { CircleNotch, PaperPlaneTilt } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function VisitorForm({ onSuccess }: { onSuccess?: () => void }) {
	const [name, setName] = useState('')
	const [purpose, setPurpose] = useState('')
	const [checkInDate, setCheckInDate] = useState('')
	const [checkOutDate, setCheckOutDate] = useState('')
	const [submitting, setSubmitting] = useState(false)

	const submit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault()

		if (checkOutDate < checkInDate) {
			toast.error('Check-out date must be on or after the check-in date.')
			return
		}

		setSubmitting(true)
		const { ok, status } = await api('/api/visitor/new-visitor', {
			method: 'POST',
			body: JSON.stringify({ name, purpose, checkInDate, checkOutDate })
		})
		setSubmitting(false)

		if (ok && status === 201) {
			if (onSuccess) {
				onSuccess()
			} else {
				toast.success('Visitor added to the log.')
			}
			setName('')
			setPurpose('')
			setCheckInDate('')
			setCheckOutDate('')
		} else {
			toast.error('Please check your inputs & try again.')
		}
	}

	return (
		<Card>
			<CardContent className="pt-6">
				<form onSubmit={submit} className="space-y-5">
					<div className="space-y-2">
						<Label htmlFor="visitor-name">Full name</Label>
						<Input
							id="visitor-name"
							placeholder="Your full name"
							required
							value={name}
							onChange={(e) => setName(e.target.value)}
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="visitor-purpose">Purpose of visit</Label>
						<Input
							id="visitor-purpose"
							placeholder="e.g. Guest lecture, parent meeting"
							required
							value={purpose}
							onChange={(e) => setPurpose(e.target.value)}
						/>
					</div>

					<div className="grid gap-5 sm:grid-cols-2">
						<div className="space-y-2">
							<Label htmlFor="check-in">Check-in date</Label>
							<Input
								id="check-in"
								type="date"
								required
								value={checkInDate}
								onChange={(e) => setCheckInDate(e.target.value)}
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="check-out">Check-out date</Label>
							<Input
								id="check-out"
								type="date"
								required
								value={checkOutDate}
								onChange={(e) => setCheckOutDate(e.target.value)}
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
							Submit visit
						</Button>
					</div>
				</form>
			</CardContent>
		</Card>
	)
}

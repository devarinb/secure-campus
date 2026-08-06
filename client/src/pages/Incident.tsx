import { FormEvent, useState } from 'react'
import { CircleNotch, PaperPlaneTilt, Warning } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const Incident = () => {
	const [incidentName, setIncidentName] = useState('')
	const [description, setDescription] = useState('')
	const [submitting, setSubmitting] = useState(false)

	const submit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault()
		if (incidentName.trim().length < 3) {
			toast.error('Title must be at least 3 characters.')
			return
		}
		if (description.trim().length < 10) {
			toast.error('Description must be at least 10 characters.')
			return
		}
		setSubmitting(true)
		const { ok, status } = await api('/api/incident/report', {
			method: 'POST',
			body: JSON.stringify({ incidentName, description })
		})
		setSubmitting(false)

		if (ok && status === 201) {
			toast.success('Incident reported. Security has been notified.')
			setIncidentName('')
			setDescription('')
		} else {
			toast.error('Failed to report incident. Check your inputs & try again.')
		}
	}

	return (
		<div className="mx-auto max-w-2xl">
			<PageHeader
				icon={Warning}
				title="Report an Incident"
				description="Log a safety concern so the security team can respond and track it."
			/>

			<Card>
				<CardContent className="pt-6">
					<form onSubmit={submit} className="space-y-5">
						<div className="space-y-2">
							<Label htmlFor="incident-name">Incident title</Label>
							<Input
								id="incident-name"
								placeholder="e.g. Suspicious activity near Block C"
								required
								value={incidentName}
								onChange={(e) => setIncidentName(e.target.value)}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="incident-desc">Description</Label>
							<Textarea
								id="incident-desc"
								rows={5}
								placeholder="Describe what happened, where, and when…"
								required
								value={description}
								onChange={(e) => setDescription(e.target.value)}
							/>
							<p className="text-xs text-muted-foreground">
								Include as much detail as possible — time, location and people
								involved.
							</p>
						</div>

						<div className="flex justify-end">
							<Button type="submit" disabled={submitting}>
								{submitting ? (
									<CircleNotch className="size-4 animate-spin" />
								) : (
									<PaperPlaneTilt className="size-4" />
								)}
								Submit report
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>
		</div>
	)
}

export default Incident

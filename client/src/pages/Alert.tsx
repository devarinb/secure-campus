import { FormEvent, useState } from 'react'
import { BellRinging, CircleNotch, PaperPlaneTilt } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select'

const GROUPS = [
	{ value: 'STUDENT', label: 'Students' },
	{ value: 'FACULTY', label: 'Faculty' },
	{ value: 'GUARD', label: 'Security Guards' }
] as const

const Alert = () => {
	const [alertName, setAlertName] = useState('')
	const [description, setDescription] = useState('')
	const [group, setGroup] = useState<string>('STUDENT')
	const [submitting, setSubmitting] = useState(false)

	const submit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault()
		setSubmitting(true)
		const { ok, status } = await api('/api/alert/new-alert', {
			method: 'POST',
			body: JSON.stringify({ alertName, description, group })
		})
		setSubmitting(false)

		if (ok && status === 201) {
			const label = GROUPS.find((g) => g.value === group)?.label ?? group
			toast.success(`Alert broadcast to all ${label}.`)
			setAlertName('')
			setDescription('')
			setGroup('STUDENT')
		} else {
			toast.error('Check your inputs & try again.')
		}
	}

	return (
		<div className="mx-auto max-w-2xl">
			<PageHeader
				icon={BellRinging}
				title="Broadcast an Alert"
				description="Send an urgent notification to a specific group across campus."
			/>

			<Card>
				<CardContent className="pt-6">
					<form onSubmit={submit} className="space-y-5">
						<div className="space-y-2">
							<Label htmlFor="alert-name">Alert title</Label>
							<Input
								id="alert-name"
								placeholder="e.g. Fire drill at 3:00 PM"
								required
								value={alertName}
								onChange={(e) => setAlertName(e.target.value)}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="alert-message">Message</Label>
							<Textarea
								id="alert-message"
								rows={4}
								placeholder="What should recipients know?"
								required
								value={description}
								onChange={(e) => setDescription(e.target.value)}
							/>
						</div>

						<div className="space-y-2">
							<Label>Send to</Label>
							<Select value={group} onValueChange={setGroup}>
								<SelectTrigger>
									<SelectValue placeholder="Select a group" />
								</SelectTrigger>
								<SelectContent>
									{GROUPS.map((g) => (
										<SelectItem key={g.value} value={g.value}>
											{g.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						<div className="flex justify-end">
							<Button type="submit" disabled={submitting}>
								{submitting ? (
									<CircleNotch className="size-4 animate-spin" />
								) : (
									<PaperPlaneTilt className="size-4" />
								)}
								Broadcast alert
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>
		</div>
	)
}

export default Alert

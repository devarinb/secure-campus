import { FormEvent, useState } from 'react'
import { CircleNotch, Package, PaperPlaneTilt } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const LostItem = () => {
	const [itemName, setItemName] = useState('')
	const [itemDescription, setItemDescription] = useState('')
	const [itemPictureUrl, setItemPictureUrl] = useState('')
	const [submitting, setSubmitting] = useState(false)

	const submit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault()
		setSubmitting(true)
		const { ok, status } = await api('/api/lost-item/report', {
			method: 'POST',
			body: JSON.stringify({ itemName, itemDescription, itemPictureUrl })
		})
		setSubmitting(false)

		if (ok && status === 201) {
			toast.success('Lost item reported successfully.')
			setItemName('')
			setItemDescription('')
			setItemPictureUrl('')
		} else {
			toast.error('Failed to report lost item. Check your inputs & try again.')
		}
	}

	return (
		<div className="mx-auto max-w-2xl">
			<PageHeader
				icon={Package}
				title="Report a Lost Item"
				description="Describe what you lost so it can be matched against found items."
			/>

			<Card>
				<CardContent className="pt-6">
					<form onSubmit={submit} className="space-y-5">
						<div className="space-y-2">
							<Label htmlFor="item-name">Item type</Label>
							<Input
								id="item-name"
								placeholder="e.g. Black backpack, student ID, laptop"
								required
								value={itemName}
								onChange={(e) => setItemName(e.target.value)}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="item-desc">Description</Label>
							<Textarea
								id="item-desc"
								rows={4}
								placeholder="Brand, colour, distinguishing marks, where you last saw it…"
								required
								value={itemDescription}
								onChange={(e) => setItemDescription(e.target.value)}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="item-url">
								Photo link{' '}
								<span className="font-normal text-muted-foreground">
									(optional)
								</span>
							</Label>
							<Input
								id="item-url"
								type="url"
								placeholder="https://drive.google.com/…"
								value={itemPictureUrl}
								onChange={(e) => setItemPictureUrl(e.target.value)}
							/>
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

export default LostItem

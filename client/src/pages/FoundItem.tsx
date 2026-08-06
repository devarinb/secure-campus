import { FormEvent, useEffect, useState } from 'react'
import {
	CircleNotch,
	MagnifyingGlass,
	Package,
	PaperPlaneTilt
} from '@phosphor-icons/react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from '@/components/ui/table'

type FoundItem = {
	id: string
	description: string
	createdAt: string
	foundBy: { id: string; name: string; email: string }
}

const FoundItemPage = () => {
	const [description, setDescription] = useState('')
	const [submitting, setSubmitting] = useState(false)
	const [items, setItems] = useState<FoundItem[]>([])
	const [loading, setLoading] = useState(true)
	const [q, setQ] = useState('')

	const fetchItems = (search = '') => {
		setLoading(true)
		const params = new URLSearchParams({ page: '1', limit: '20' })
		if (search) params.set('q', search)
		api<{ data: FoundItem[] }>(`/api/found-item?${params.toString()}`).then(({ ok, data }) => {
			if (ok) {
				const list = Array.isArray(data) ? data : (data as { data: FoundItem[] }).data ?? []
				setItems(list)
			}
			setLoading(false)
		})
	}

	useEffect(() => {
		fetchItems()
	}, [])

	const submit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault()
		if (description.trim().length < 10) {
			toast.error('Description must be at least 10 characters.')
			return
		}
		setSubmitting(true)
		const { ok, status } = await api('/api/found-item/report', {
			method: 'POST',
			body: JSON.stringify({ description })
		})
		setSubmitting(false)
		if (ok && status === 201) {
			toast.success('Found item reported. Thank you!')
			setDescription('')
			fetchItems(q)
		} else {
			toast.error('Failed to report. Check your input & try again.')
		}
	}

	const onSearch = (e: FormEvent) => {
		e.preventDefault()
		fetchItems(q)
	}

	return (
		<div className="mx-auto max-w-4xl space-y-8">
			<PageHeader
				icon={MagnifyingGlass}
				title="Found Items"
				description="Report an item you found or browse items others have turned in."
			/>

			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2 text-base">
						<Package className="size-4" /> Report a found item
					</CardTitle>
				</CardHeader>
				<CardContent>
					<form onSubmit={submit} className="space-y-5">
						<div className="space-y-2">
							<Label htmlFor="found-desc">Description</Label>
							<Textarea
								id="found-desc"
								rows={3}
								placeholder="What did you find, where, and when…"
								required
								value={description}
								onChange={(e) => setDescription(e.target.value)}
							/>
							<p className="text-xs text-muted-foreground">
								Include location and distinguishing details so the owner can claim it.
							</p>
						</div>
						<div className="flex justify-end">
							<Button type="submit" disabled={submitting}>
								{submitting ? (
									<CircleNotch className="size-4 animate-spin" />
								) : (
									<PaperPlaneTilt className="size-4" />
								)}
								Submit
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className="text-base">Recently found</CardTitle>
					<form onSubmit={onSearch} className="mt-3 flex gap-2">
						<Input
							placeholder="Search descriptions…"
							value={q}
							onChange={(e) => setQ(e.target.value)}
						/>
						<Button type="submit" variant="outline">
							<MagnifyingGlass className="size-4" />
							Search
						</Button>
					</form>
				</CardHeader>
				<CardContent className="px-0 sm:px-2">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead className="pl-6">Description</TableHead>
								<TableHead>Found by</TableHead>
								<TableHead className="pr-6">Date</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{loading ? (
								Array.from({ length: 3 }).map((_, i) => (
									<TableRow key={i}>
										{Array.from({ length: 3 }).map((__, j) => (
											<TableCell key={j} className="first:pl-6 last:pr-6">
												<Skeleton className="h-4 w-full max-w-[180px]" />
											</TableCell>
										))}
									</TableRow>
								))
							) : items.length === 0 ? (
								<TableRow>
									<TableCell colSpan={3} className="py-10 text-center text-muted-foreground">
										No found items yet.
									</TableCell>
								</TableRow>
							) : (
								items.map((item) => (
									<TableRow key={item.id}>
										<TableCell className="pl-6 max-w-md text-sm">
											{item.description}
										</TableCell>
										<TableCell className="text-muted-foreground text-sm">
											{item.foundBy.name}
										</TableCell>
										<TableCell className="pr-6 text-muted-foreground text-sm">
											{new Date(item.createdAt).toLocaleDateString('en-IN', {
												day: '2-digit',
												month: 'short',
												year: 'numeric'
											})}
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

export default FoundItemPage

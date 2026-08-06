import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, UserCheck } from '@phosphor-icons/react'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from '@/components/ui/table'

type Visitor = {
	id: string
	name: string
	purpose: string
	uniqueId: string
	checkIn: string
	checkOut: string
	createdAt: string
}

const formatDate = (iso: string) =>
	new Date(iso).toLocaleDateString('en-IN', {
		day: '2-digit',
		month: 'short',
		year: 'numeric'
	})

const Visitor = () => {
	const [visitors, setVisitors] = useState<Visitor[]>([])
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		api<Visitor[]>('/api/visitor').then(({ ok, data }) => {
			if (ok && Array.isArray(data)) setVisitors(data)
			setLoading(false)
		})
	}, [])

	return (
		<div>
			<PageHeader
				icon={UserCheck}
				title="Visitor Log"
				description="Every visitor check-in recorded across campus."
				action={
					<Button asChild variant="outline">
						<Link to="/visitor-checkin">
							<Plus className="size-4" /> New entry
						</Link>
					</Button>
				}
			/>

			<Card>
				<CardContent className="px-0 sm:px-2">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead className="pl-6">Visitor</TableHead>
								<TableHead>Purpose</TableHead>
								<TableHead>Pass ID</TableHead>
								<TableHead>Check-in</TableHead>
								<TableHead className="pr-6">Check-out</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{loading ? (
								Array.from({ length: 4 }).map((_, i) => (
									<TableRow key={i}>
										{Array.from({ length: 5 }).map((__, j) => (
											<TableCell key={j} className="first:pl-6 last:pr-6">
												<Skeleton className="h-4 w-full max-w-[120px]" />
											</TableCell>
										))}
									</TableRow>
								))
							) : visitors.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={5}
										className="py-10 text-center text-muted-foreground"
									>
										No visitors logged yet.
									</TableCell>
								</TableRow>
							) : (
								visitors.map((v) => (
									<TableRow key={v.id}>
										<TableCell className="pl-6 font-medium">{v.name}</TableCell>
										<TableCell className="text-muted-foreground">
											{v.purpose}
										</TableCell>
										<TableCell className="font-mono text-xs">
											{v.uniqueId}
										</TableCell>
										<TableCell className="text-muted-foreground">
											{formatDate(v.checkIn)}
										</TableCell>
										<TableCell className="pr-6 text-muted-foreground">
											{formatDate(v.checkOut)}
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

export default Visitor

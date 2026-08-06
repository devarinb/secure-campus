import { ChangeEvent, FormEvent, useMemo, useState } from 'react'
import { Country, State } from 'country-state-city'
import { CircleNotch, UserPlus } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select'
import { Combobox } from '@/components/ui/combobox'

const GENDERS = [
	{ value: 'MALE', label: 'Male' },
	{ value: 'FEMALE', label: 'Female' },
	{ value: 'PREFER_NOT_TO_SAY', label: 'Prefer not to say' }
] as const

const ROLES = [
	{ value: 'STUDENT', label: 'Student' },
	{ value: 'FACULTY', label: 'Faculty' },
	{ value: 'GUARD', label: 'Security Guard' },
	{ value: 'ADMIN', label: 'Administrator' }
] as const

const initialForm = {
	name: '',
	email: '',
	password: '',
	phoneNumber: '',
	dateOfBirth: '',
	gender: 'PREFER_NOT_TO_SAY',
	role: 'STUDENT',
	streetAddress1: '',
	streetAddress2: '',
	country: '',
	city: '',
	state: '',
	pincode: ''
}

export function RegistrationForm({
	isAdmin = false,
	onSuccess
}: {
	isAdmin?: boolean
	onSuccess?: () => void
}) {
	const [form, setForm] = useState(initialForm)
	const [submitting, setSubmitting] = useState(false)

	// Country/state data is bundled by `country-state-city`. We track the ISO
	// codes locally (for the cascade) but submit the human-readable names.
	const countries = useMemo(() => Country.getAllCountries(), [])
	const [countryIso, setCountryIso] = useState('')
	const [stateIso, setStateIso] = useState('')
	const states = useMemo(
		() => (countryIso ? State.getStatesOfCountry(countryIso) : []),
		[countryIso]
	)

	const countryOptions = useMemo(
		() =>
			countries.map((c) => ({
				value: c.isoCode,
				label: `${c.flag} ${c.name}`
			})),
		[countries]
	)
	const stateOptions = useMemo(
		() => states.map((s) => ({ value: s.isoCode, label: s.name })),
		[states]
	)

	const set =
		(key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) =>
			setForm((f) => ({ ...f, [key]: e.target.value }))

	const onCountryChange = (iso: string) => {
		const c = countries.find((x) => x.isoCode === iso)
		setCountryIso(iso)
		setStateIso('')
		setForm((f) => ({ ...f, country: c?.name ?? '', state: '' }))
	}

	const onStateChange = (iso: string) => {
		const s = State.getStatesOfCountry(countryIso).find((x) => x.isoCode === iso)
		setStateIso(iso)
		setForm((f) => ({ ...f, state: s?.name ?? '' }))
	}

	const submit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault()

		if (!form.country) {
			toast.error('Please select your country.')
			return
		}
		if (!form.state) {
			toast.error('Please select or enter your state.')
			return
		}

		setSubmitting(true)
		const { ok, data } = await api<{ id?: string; message?: string }>(
			'/api/auth/register',
			{
				method: 'POST',
				body: JSON.stringify({
					...form,
					streetAddress2: form.streetAddress2 || undefined,
					// role is only honoured for admins server-side; omit otherwise
					role: isAdmin ? form.role : undefined
				})
			}
		)
		setSubmitting(false)

		if (ok && data.id) {
			if (isAdmin) {
				toast.success(`${form.name} registered and approved.`)
				setForm(initialForm)
				setCountryIso('')
				setStateIso('')
			} else {
				onSuccess?.()
			}
		} else {
			toast.error(data.message || 'Check your inputs and try again.')
		}
	}

	return (
		<form onSubmit={submit} className="space-y-6">
			{/* Account */}
			<Card>
				<CardHeader>
					<CardTitle className="text-base">Account</CardTitle>
					<CardDescription>Login and contact details.</CardDescription>
				</CardHeader>
				<CardContent className="grid gap-5 sm:grid-cols-2">
					<div className="space-y-2 sm:col-span-2">
						<Label htmlFor="name">Full name</Label>
						<Input
							id="name"
							required
							placeholder="Jordan Rivera"
							value={form.name}
							onChange={set('name')}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="email">Email address</Label>
						<Input
							id="email"
							type="email"
							required
							placeholder="jordan@campus.edu"
							value={form.email}
							onChange={set('email')}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="password">Password</Label>
						<Input
							id="password"
							type="password"
							required
							placeholder="••••••••"
							value={form.password}
							onChange={set('password')}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="phone">Phone number</Label>
						<Input
							id="phone"
							type="tel"
							required
							placeholder="+1 555 000 1234"
							value={form.phoneNumber}
							onChange={set('phoneNumber')}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="dob">Date of birth</Label>
						<Input
							id="dob"
							type="date"
							required
							value={form.dateOfBirth}
							onChange={set('dateOfBirth')}
						/>
					</div>
					<div className="space-y-2">
						<Label>Gender</Label>
						<Select
							value={form.gender}
							onValueChange={(v) => setForm((f) => ({ ...f, gender: v }))}
						>
							<SelectTrigger>
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{GENDERS.map((g) => (
									<SelectItem key={g.value} value={g.value}>
										{g.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					{isAdmin && (
						<div className="space-y-2">
							<Label>Role</Label>
							<Select
								value={form.role}
								onValueChange={(v) => setForm((f) => ({ ...f, role: v }))}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{ROLES.map((r) => (
										<SelectItem key={r.value} value={r.value}>
											{r.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					)}
				</CardContent>
			</Card>

			{/* Address */}
			<Card>
				<CardHeader>
					<CardTitle className="text-base">Address</CardTitle>
					<CardDescription>Residential details on file.</CardDescription>
				</CardHeader>
				<CardContent className="grid gap-5 sm:grid-cols-2">
					<div className="space-y-2 sm:col-span-2">
						<Label htmlFor="addr1">Street address</Label>
						<Input
							id="addr1"
							required
							placeholder="123 University Ave"
							value={form.streetAddress1}
							onChange={set('streetAddress1')}
						/>
					</div>
					<div className="space-y-2 sm:col-span-2">
						<Label htmlFor="addr2">
							Address line 2{' '}
							<span className="font-normal text-muted-foreground">
								(optional)
							</span>
						</Label>
						<Input
							id="addr2"
							placeholder="Apartment, suite, etc."
							value={form.streetAddress2}
							onChange={set('streetAddress2')}
						/>
					</div>
					<div className="space-y-2">
						<Label>Country</Label>
						<Combobox
							options={countryOptions}
							value={countryIso}
							onChange={onCountryChange}
							placeholder="Select country"
							searchPlaceholder="Search countries…"
							emptyText="No country found."
						/>
					</div>
					<div className="space-y-2">
						<Label>State / Province</Label>
						{states.length > 0 ? (
							<Combobox
								options={stateOptions}
								value={stateIso}
								onChange={onStateChange}
								placeholder="Select state"
								searchPlaceholder="Search states…"
								emptyText="No state found."
								disabled={!countryIso}
							/>
						) : (
							<Input
								placeholder={
									countryIso ? 'Enter state / province' : 'Select a country first'
								}
								value={form.state}
								onChange={set('state')}
								disabled={!countryIso}
							/>
						)}
					</div>
					<div className="space-y-2">
						<Label htmlFor="city">City</Label>
						<Input id="city" required value={form.city} onChange={set('city')} />
					</div>
					<div className="space-y-2">
						<Label htmlFor="pincode">Postal code</Label>
						<Input
							id="pincode"
							required
							value={form.pincode}
							onChange={set('pincode')}
						/>
					</div>
				</CardContent>
			</Card>

			<div className="flex justify-end">
				<Button type="submit" disabled={submitting}>
					{submitting ? (
						<CircleNotch className="size-4 animate-spin" />
					) : (
						<UserPlus className="size-4" />
					)}
					{isAdmin ? 'Register member' : 'Create account'}
				</Button>
			</div>
		</form>
	)
}

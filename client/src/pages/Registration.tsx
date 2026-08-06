import { UserPlus } from '@phosphor-icons/react'
import { PageHeader } from '@/components/page-header'
import { RegistrationForm } from '@/components/registration-form'

const Registration = () => {
	return (
		<div className="mx-auto max-w-3xl">
			<PageHeader
				icon={UserPlus}
				title="Register a Member"
				description="Onboard a student, faculty member or guard. Members you add here are approved automatically."
			/>
			<RegistrationForm isAdmin />
		</div>
	)
}

export default Registration

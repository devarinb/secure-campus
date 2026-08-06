import { useState } from 'react'
import { CaretUpDown, Check } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList
} from '@/components/ui/command'
import {
	Popover,
	PopoverContent,
	PopoverTrigger
} from '@/components/ui/popover'

export type ComboboxOption = {
	value: string
	/** Shown in the list and used as the search key. */
	label: string
}

export function Combobox({
	options,
	value,
	onChange,
	placeholder = 'Select…',
	searchPlaceholder = 'Search…',
	emptyText = 'No results.',
	disabled = false
}: {
	options: ComboboxOption[]
	value: string
	onChange: (value: string) => void
	placeholder?: string
	searchPlaceholder?: string
	emptyText?: string
	disabled?: boolean
}) {
	const [open, setOpen] = useState(false)
	const selected = options.find((o) => o.value === value)

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger
				type="button"
				disabled={disabled}
				role="combobox"
				aria-expanded={open}
				className={cn(
					'flex h-10 w-full items-center justify-between rounded-md border border-input bg-card px-3 py-2 text-sm shadow-sm transition-colors',
					'focus:outline-none focus:border-ring focus:ring-[3px] focus:ring-ring/30',
					'disabled:cursor-not-allowed disabled:opacity-50'
				)}
			>
				<span className={cn('line-clamp-1 text-left', !selected && 'text-muted-foreground')}>
					{selected ? selected.label : placeholder}
				</span>
				<CaretUpDown className="size-4 shrink-0 opacity-60" />
			</PopoverTrigger>
			<PopoverContent
				align="start"
				className="w-[var(--radix-popover-trigger-width)] p-0"
			>
				<Command>
					<CommandInput placeholder={searchPlaceholder} />
					<CommandList>
						<CommandEmpty>{emptyText}</CommandEmpty>
						<CommandGroup>
							{options.map((option) => (
								<CommandItem
									key={option.value}
									value={option.label}
									onSelect={() => {
										onChange(option.value)
										setOpen(false)
									}}
								>
									<Check
										className={cn(
											'size-4 shrink-0',
											option.value === value ? 'opacity-100' : 'opacity-0'
										)}
									/>
									<span className="line-clamp-1">{option.label}</span>
								</CommandItem>
							))}
						</CommandGroup>
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	)
}

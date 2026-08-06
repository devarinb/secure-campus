import {
	createContext,
	useContext,
	useEffect,
	useMemo,
	useState,
	type ReactNode
} from 'react'

type Theme = 'light' | 'dark' | 'system'
type ResolvedTheme = 'light' | 'dark'

type ThemeContextValue = {
	theme: Theme
	resolvedTheme: ResolvedTheme
	setTheme: (theme: Theme) => void
	toggle: () => void
}

const STORAGE_KEY = 'secure-campus-theme'

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

const getSystemTheme = (): ResolvedTheme =>
	window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

export function ThemeProvider({ children }: { children: ReactNode }) {
	const [theme, setThemeState] = useState<Theme>(
		() => (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? 'system'
	)
	const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme)

	// Track OS preference changes while in "system" mode.
	useEffect(() => {
		const mql = window.matchMedia('(prefers-color-scheme: dark)')
		const onChange = () => setSystemTheme(mql.matches ? 'dark' : 'light')
		mql.addEventListener('change', onChange)
		return () => mql.removeEventListener('change', onChange)
	}, [])

	const resolvedTheme: ResolvedTheme =
		theme === 'system' ? systemTheme : theme

	useEffect(() => {
		const root = document.documentElement
		root.classList.toggle('dark', resolvedTheme === 'dark')
		root.style.colorScheme = resolvedTheme
	}, [resolvedTheme])

	const value = useMemo<ThemeContextValue>(
		() => ({
			theme,
			resolvedTheme,
			setTheme: (next: Theme) => {
				localStorage.setItem(STORAGE_KEY, next)
				setThemeState(next)
			},
			toggle: () => {
				const next: Theme = resolvedTheme === 'dark' ? 'light' : 'dark'
				localStorage.setItem(STORAGE_KEY, next)
				setThemeState(next)
			}
		}),
		[theme, resolvedTheme]
	)

	return (
		<ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
	)
}

export function useTheme() {
	const ctx = useContext(ThemeContext)
	if (!ctx) throw new Error('useTheme must be used within a ThemeProvider')
	return ctx
}

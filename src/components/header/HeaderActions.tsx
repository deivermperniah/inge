import { useEffect, useRef, useState, type ReactElement } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
	ArrowRight01Icon,
	BookOpen01Icon,
	Cancel01Icon,
	ChartColumnIncreasingIcon,
	ComputerIcon,
	Logout03Icon,
	Menu01Icon,
	Moon02Icon,
	Mortarboard01Icon,
	Sun03Icon,
} from '@hugeicons/core-free-icons';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { getCachedProfile, getProfile, type Profile } from '@/lib/data';
import { getStoredTheme, setTheme, watchSystemTheme, type Theme } from '@/lib/theme';
import { cn } from '@/lib/utils';

const THEMES: { value: Theme; label: string; icon: IconSvgElement }[] = [
	{ value: 'system', label: 'Sistema', icon: ComputerIcon },
	{ value: 'light', label: 'Claro', icon: Sun03Icon },
	{ value: 'dark', label: 'Oscuro', icon: Moon02Icon },
];

const NAV: { label: string; icon: IconSvgElement; event: string }[] = [
	{ label: 'Progreso', icon: ChartColumnIncreasingIcon, event: 'open-schedule-modal' },
	{ label: 'Asignaturas', icon: BookOpen01Icon, event: 'open-subjects-modal' },
];

const ADMIN_EVENT = 'open-admin-trayectos-modal';

const ghostClass = 'h-11 min-w-11 gap-2 px-3 text-sm font-semibold text-muted-foreground dark:hover:bg-muted';
const popupClass =
	'rounded-[20px] border bg-card text-card-foreground ring-0 motion-reduce:animate-none';

function open(event: string) {
	document.dispatchEvent(new Event(event));
}

function Icon({ icon, size = 20 }: { icon: IconSvgElement; size?: number }) {
	return <HugeiconsIcon icon={icon} size={size} strokeWidth={1.8} />;
}

function WithTooltip({ tip, render, className }: { tip: string; render: ReactElement; className?: string }) {
	return (
		<Tooltip>
			<TooltipTrigger render={render} />
			<TooltipContent side="bottom" className={className}>
				{tip}
			</TooltipContent>
		</Tooltip>
	);
}

function UserAvatar({ initial, className, textClass }: { initial: string; className: string; textClass: string }) {
	return (
		<Avatar className={cn('after:hidden', className)}>
			<AvatarFallback className={cn('bg-primary font-semibold text-primary-foreground', textClass)}>
				{initial}
			</AvatarFallback>
		</Avatar>
	);
}

function ThemeOptions({ theme, onChange }: { theme: Theme; onChange: (theme: Theme) => void }) {
	return (
		<div role="radiogroup" aria-label="Tema" className="grid grid-cols-3 gap-1 rounded-[14px] bg-muted p-1">
			{THEMES.map((t) => (
				<button
					key={t.value}
					type="button"
					role="radio"
					aria-checked={theme === t.value}
					onClick={() => onChange(t.value)}
					className="flex min-h-11 flex-col items-center justify-center gap-1.5 rounded-[10px] px-1.5 py-2.5 text-sm font-semibold text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-checked:bg-card aria-checked:text-foreground aria-checked:shadow-sm"
				>
					<Icon icon={t.icon} />
					{t.label}
				</button>
			))}
		</div>
	);
}

function LogoutButton({ className }: { className?: string }) {
	return (
		<Button
			render={<a href="/logout" />}
			className={cn(
				'h-11 w-full gap-2 bg-destructive text-[15px] font-semibold text-white hover:bg-destructive hover:brightness-[0.85]',
				className,
			)}
		>
			<Icon icon={Logout03Icon} size={18} />
			Cerrar sesión
		</Button>
	);
}

export default function HeaderActions() {
	const [theme, setThemeState] = useState<Theme>('system');
	const [profile, setProfile] = useState<Profile | null>(getCachedProfile);
	const [menuOpen, setMenuOpen] = useState(false);
	const pendingEvent = useRef<string | null>(null);
	const menuButton = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		setThemeState(getStoredTheme());
		getProfile().then(setProfile);
		return watchSystemTheme();
	}, []);

	const userEmail = profile?.email ?? '';
	const isAdmin = profile?.isAdmin ?? false;

	const changeTheme = (value: Theme) => {
		setThemeState(value);
		setTheme(value);
	};

	const openFromMenu = (event: string) => {
		pendingEvent.current = event;
		setMenuOpen(false);
	};

	const themeIcon = THEMES.find((t) => t.value === theme)?.icon ?? ComputerIcon;
	const initial = userEmail.charAt(0).toUpperCase() || '?';

	return (
		<TooltipProvider delay={300}>
			<nav aria-label="Acciones" className="flex items-center gap-1 max-[641px]:hidden">
				{isAdmin && (
					<>
						<Button
							onClick={() => open(ADMIN_EVENT)}
							className="h-11 gap-2 bg-warning/15 px-3.5 text-sm font-semibold text-warning-ink hover:bg-warning hover:text-warning-foreground"
						>
							<Icon icon={Mortarboard01Icon} size={18} />
							Trayectos
						</Button>
						<span aria-hidden="true" className="mx-2 h-6 w-px bg-border" />
					</>
				)}

				{NAV.map((item) => (
					<WithTooltip
						key={item.event}
						tip={item.label}
						className="min-[761px]:hidden"
						render={
							<Button variant="ghost" aria-label={item.label} onClick={() => open(item.event)} className={ghostClass}>
								<Icon icon={item.icon} />
								<span className="max-[761px]:hidden">{item.label}</span>
							</Button>
						}
					/>
				))}

				<Popover>
					<WithTooltip
						tip="Tema"
						render={
							<PopoverTrigger
								render={<Button variant="ghost" aria-label="Tema" className={cn(ghostClass, 'w-11 px-0')} />}
							>
								<Icon icon={themeIcon} />
							</PopoverTrigger>
						}
					/>
					<PopoverContent align="end" sideOffset={10} aria-label="Tema" className={cn(popupClass, 'w-80 gap-2.5 p-3.5')}>
						<span className="text-[13px] font-semibold">Tema</span>
						<ThemeOptions theme={theme} onChange={changeTheme} />
					</PopoverContent>
				</Popover>

				{!profile ? (
					<div className="flex size-11 items-center justify-center">
						<Skeleton className="size-[34px] rounded-full" />
					</div>
				) : (
					<Popover>
						<WithTooltip
							tip="Cuenta"
							render={
								<PopoverTrigger
									render={
										<button
											type="button"
											aria-label="Cuenta"
											className="flex size-11 items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
										/>
									}
								>
									<UserAvatar initial={initial} className="size-[34px]" textClass="text-[15px]" />
								</PopoverTrigger>
							}
						/>
						<PopoverContent
							align="end"
							sideOffset={10}
							aria-label="Cuenta"
							className={cn(popupClass, 'w-[300px] gap-0 overflow-hidden p-0')}
						>
							<div className="flex items-center gap-3.5 bg-muted p-5">
								<UserAvatar initial={initial} className="size-12" textClass="text-xl" />
								<div className="flex min-w-0 flex-col gap-1">
									<span className="text-xs text-muted-foreground">Correo electrónico</span>
									<span className="truncate text-sm font-medium">{userEmail}</span>
								</div>
							</div>
							<div className="p-3">
								<LogoutButton />
							</div>
						</PopoverContent>
					</Popover>
				)}
			</nav>

			<Sheet
				open={menuOpen}
				onOpenChange={setMenuOpen}
				onOpenChangeComplete={(isOpen) => {
					if (isOpen || !pendingEvent.current) return;
					menuButton.current?.focus();
					open(pendingEvent.current);
					pendingEvent.current = null;
				}}
			>
				<SheetTrigger
					render={
						<Button
							ref={menuButton}
							variant="ghost"
							aria-label="Menú"
							className="size-11 px-0 text-foreground min-[641px]:hidden dark:hover:bg-muted"
						/>
					}
				>
					<HugeiconsIcon icon={Menu01Icon} size={22} strokeWidth={2} />
				</SheetTrigger>
				<SheetContent
					showCloseButton={false}
					className="overflow-auto bg-background text-foreground shadow-2xl motion-reduce:transition-none data-[side=right]:w-[min(360px,100%)] data-[side=right]:sm:max-w-none"
				>
					<div className="flex h-[68px] shrink-0 items-center justify-between border-b pr-3 pl-5">
						<SheetTitle className="text-lg font-semibold">Menú</SheetTitle>
						<SheetClose
							render={
								<Button variant="ghost" aria-label="Cerrar" className={cn(ghostClass, 'w-11 px-0')} />
							}
						>
							<HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={2} />
						</SheetClose>
					</div>

					<div className="flex flex-1 flex-col gap-[18px] p-4">
						<div className="flex items-center gap-3.5 rounded-[18px] bg-muted p-3.5">
							<UserAvatar initial={initial} className="size-11" textClass="text-lg" />
							<div className="flex min-w-0 flex-col gap-0.5">
								<span className="text-xs text-muted-foreground">Correo electrónico</span>
								<span className="truncate text-sm font-medium">{userEmail}</span>
							</div>
						</div>

						<nav aria-label="Navegación" className="flex flex-col gap-0.5">
							{[
								...(isAdmin ? [{ label: 'Trayectos', icon: Mortarboard01Icon, event: ADMIN_EVENT }] : []),
								...NAV,
							].map((item) => (
								<button
									key={item.event}
									type="button"
									onClick={() => openFromMenu(item.event)}
									className="flex min-h-[52px] w-full items-center gap-3.5 rounded-[14px] px-3.5 text-[15px] font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
								>
									<span
										className={cn(
											'grid size-9 shrink-0 place-content-center rounded-[10px]',
											item.event === ADMIN_EVENT
												? 'bg-warning/15 text-warning-ink'
												: 'bg-muted text-muted-foreground',
										)}
									>
										<Icon icon={item.icon} size={18} />
									</span>
									{item.label}
									<span className="ml-auto text-muted-foreground">
										<Icon icon={ArrowRight01Icon} size={18} />
									</span>
								</button>
							))}
						</nav>

						<div className="flex flex-col gap-2.5">
							<span className="px-1 text-[13px] font-semibold">Tema</span>
							<ThemeOptions theme={theme} onChange={changeTheme} />
						</div>

						<LogoutButton className="mt-auto" />
					</div>
				</SheetContent>
			</Sheet>
		</TooltipProvider>
	);
}

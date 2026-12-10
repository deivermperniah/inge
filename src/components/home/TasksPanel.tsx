import { useId, useRef, useSyncExternalStore, type KeyboardEvent, type ReactNode } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon } from '@hugeicons/core-free-icons';
import { Button } from '@/components/ui/button';
import { Sheet, SheetClose, SheetContent, SheetTitle } from '@/components/ui/sheet';
import type { Subject } from '@/lib/data';
import { cn } from '@/lib/utils';

const MOBILE_QUERY = '(max-width: 640px)';

function subscribe(onChange: () => void) {
	const query = matchMedia(MOBILE_QUERY);
	query.addEventListener('change', onChange);
	return () => query.removeEventListener('change', onChange);
}

function useIsMobile() {
	return useSyncExternalStore(
		subscribe,
		() => matchMedia(MOBILE_QUERY).matches,
		() => false,
	);
}

export function initialTab(subject: Subject, done: Set<string>, trim: number) {
	const has = (t: number, pending = false) =>
		subject.tasks.some((task) => task.trimestre === t && (!pending || !done.has(task.id)));
	if (trim && has(trim)) return trim;
	return [1, 2, 3].find((t) => has(t, true)) ?? [1, 2, 3].find((t) => has(t)) ?? 1;
}

interface Props {
	open: boolean;
	onClose: () => void;
	subject: Subject | undefined;
	tab: number;
	onTabChange: (tab: number) => void;
	done: Set<string>;
	busy: Set<string>;
	onToggle: (taskId: string) => void;
	children?: ReactNode;
}

export default function TasksPanel({
	open,
	onClose,
	subject,
	tab,
	onTabChange,
	done,
	busy,
	onToggle,
	children,
}: Props) {
	const isMobile = useIsMobile();
	const id = useId();
	const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
	const tasks = subject?.tasks ?? [];
	const enabled = [1, 2, 3].filter((t) => tasks.some((task) => task.trimestre === t));
	const list = tasks.filter((task) => task.trimestre === tab);

	const onTabKey = (event: KeyboardEvent) => {
		if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key) || enabled.length === 0) return;
		event.preventDefault();
		const index = enabled.indexOf(tab);
		const next =
			event.key === 'Home'
				? enabled[0]
				: event.key === 'End'
					? enabled[enabled.length - 1]
					: enabled[(index + (event.key === 'ArrowRight' ? 1 : -1) + enabled.length) % enabled.length];
		onTabChange(next);
		tabRefs.current[next - 1]?.focus();
	};

	return (
		<Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
			<SheetContent
				side={isMobile ? 'bottom' : 'right'}
				showCloseButton={false}
				className="gap-0 overflow-hidden border bg-background text-foreground shadow-2xl motion-reduce:transition-none data-[side=bottom]:h-[86vh] data-[side=bottom]:rounded-t-[28px] data-[side=right]:inset-y-3 data-[side=right]:right-3 data-[side=right]:h-auto data-[side=right]:w-[min(480px,calc(100%-24px))] data-[side=right]:rounded-[28px] data-[side=right]:sm:max-w-none"
			>
				<div className="flex flex-col gap-5 pt-5 pr-5 pl-7">
					<div className="flex items-start gap-3">
						<SheetTitle className="flex-1 pt-2.5 text-[26px]/[30px] font-semibold tracking-[-0.02em]">
							{subject?.name}
						</SheetTitle>
						<SheetClose
							render={
								<Button
									variant="ghost"
									aria-label="Cerrar"
									className="size-11 px-0 text-muted-foreground dark:hover:bg-muted"
								/>
							}
						>
							<HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={2} />
						</SheetClose>
					</div>

					<div
						role="tablist"
						aria-label="Trimestre"
						onKeyDown={onTabKey}
						className="grid grid-cols-3 gap-1 rounded-[14px] bg-muted p-1"
					>
						{[1, 2, 3].map((t) => (
							<button
								key={t}
								ref={(el) => {
									tabRefs.current[t - 1] = el;
								}}
								type="button"
								role="tab"
								id={`${id}-tab-${t}`}
								aria-selected={tab === t}
								aria-controls={`${id}-panel`}
								tabIndex={tab === t ? 0 : -1}
								disabled={!enabled.includes(t)}
								onClick={() => onTabChange(t)}
								className="flex min-h-11 items-center justify-center rounded-[10px] px-2.5 text-sm font-semibold text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40 aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-sm"
							>
								Trimestre {t}
							</button>
						))}
					</div>
				</div>

				<div
					id={`${id}-panel`}
					role="tabpanel"
					aria-labelledby={`${id}-tab-${tab}`}
					className="flex flex-1 flex-col gap-2 overflow-auto px-5 pt-4 pb-6"
				>
					{list.length === 0 ? (
						<p className="py-10 text-center text-sm text-muted-foreground">Ninguna tarea aún</p>
					) : (
						list.map((task) => {
							const isDone = done.has(task.id);
							const isBusy = busy.has(task.id);
							return (
								<button
									key={task.id}
									type="button"
									onClick={() => onToggle(task.id)}
									aria-pressed={isDone}
									aria-busy={isBusy || undefined}
									className={cn(
										'group flex min-h-[60px] w-full shrink-0 items-center gap-3.5 rounded-2xl border px-4 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none',
										isDone ? 'border-transparent bg-muted' : 'bg-card hover:border-primary',
										isBusy && 'pointer-events-none opacity-60',
									)}
								>
									<span
										className={cn(
											'grid size-[26px] shrink-0 place-content-center rounded-[9px] border-2 transition motion-reduce:transition-none',
											isDone ? 'scale-105 border-success bg-success' : 'group-hover:border-primary',
										)}
									>
										<svg
											viewBox="0 0 12 12"
											fill="none"
											stroke="currentColor"
											strokeWidth="2"
											strokeLinecap="round"
											strokeLinejoin="round"
											aria-hidden="true"
											className={cn('size-3.5 text-foreground dark:text-background', !isDone && 'opacity-0')}
										>
											<path d="M2 6.5 5 9.5 10 3" />
										</svg>
									</span>
									<span className={cn('flex-1 text-[15px]/5', isDone && 'text-muted-foreground line-through')}>
										{task.text}
									</span>
								</button>
							);
						})
					)}
				</div>
				{children}
			</SheetContent>
		</Sheet>
	);
}

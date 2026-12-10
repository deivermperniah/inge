import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { HugeiconsIcon } from '@hugeicons/react';
import { Alert02Icon, AlertCircleIcon, Cancel01Icon, ViewOffSlashIcon } from '@hugeicons/core-free-icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import AdminTrayectosPanel from '@/components/admin/AdminTrayectosPanel';
import {
	fetchHome,
	getProfile,
	getUserId,
	setPersonalHidden,
	setTaskDone,
	type Subject,
	type Task,
	type Trayecto,
} from '@/lib/data';
import { STATUS_LABEL, trimStatus } from '@/lib/progress';
import { cn } from '@/lib/utils';
import ScheduleDialog from './ScheduleDialog';
import SubjectsDialog from './SubjectsDialog';
import TasksPanel, { initialTab } from './TasksPanel';

type DialogName =
	| 'subjects'
	| 'schedule'
	| 'admin-trayectos';

const DIALOG_EVENTS: Record<string, DialogName> = {
	'open-subjects-modal': 'subjects',
	'open-schedule-modal': 'schedule',
	'open-admin-trayectos-modal': 'admin-trayectos',
};

function toggled(set: Set<string>, id: string, on: boolean) {
	const next = new Set(set);
	if (on) next.add(id);
	else next.delete(id);
	return next;
}

let confettiCanvas: HTMLCanvasElement | null = null;
let fire: confetti.CreateTypes | null = null;
let bursts = 0;

async function celebrate() {
	if (!confettiCanvas || !fire) {
		confettiCanvas = document.createElement('canvas');
		confettiCanvas.popover = 'manual';
		confettiCanvas.className = 'pointer-events-none fixed inset-0 m-0 size-full border-0 bg-transparent p-0';
		document.body.append(confettiCanvas);
		fire = confetti.create(confettiCanvas, { resize: true, disableForReducedMotion: true });
	}
	if (!confettiCanvas.matches(':popover-open')) confettiCanvas.showPopover();
	const shared = { particleCount: 80, spread: 70, startVelocity: 55 };
	bursts++;
	await Promise.all([
		fire({ ...shared, angle: 60, origin: { x: 0, y: 0.8 } }),
		fire({ ...shared, angle: 120, origin: { x: 1, y: 0.8 } }),
	]);
	if (--bursts === 0 && confettiCanvas.matches(':popover-open')) confettiCanvas.hidePopover();
}

const TRIMS = [1, 2, 3];
const FILTERS = [
	{ value: 0, label: 'Todos', short: 'Todos' },
	{ value: 1, label: 'Trimestre 1', short: 'T1' },
	{ value: 2, label: 'Trimestre 2', short: 'T2' },
	{ value: 3, label: 'Trimestre 3', short: 'T3' },
];
const RING = 2 * Math.PI * 56;

function stat(tasks: Task[], done: Set<string>) {
	const d = tasks.filter((t) => done.has(t.id)).length;
	return { d, t: tasks.length, pct: tasks.length ? Math.round((d / tasks.length) * 100) : 0 };
}

function ofTrim(tasks: Task[], trim: number) {
	return trim ? tasks.filter((t) => t.trimestre === trim) : tasks;
}

function TrimBars({ tasks, done }: { tasks: Task[]; done: Set<string> }) {
	return (
		<div className="grid grid-cols-3 gap-1.5">
			{TRIMS.map((t) => {
				const s = stat(ofTrim(tasks, t), done);
				return (
					<div key={t} className="flex flex-col gap-1.5">
						<div
							className={cn(
								'h-2 overflow-hidden rounded-full',
								s.t ? 'bg-muted' : 'border-[1.5px] border-dashed border-muted-foreground/45',
							)}
						>
							<div
								className={cn(
									'h-full rounded-full transition-[width] duration-400 motion-reduce:transition-none',
									s.pct === 100 ? 'bg-success' : 'bg-primary',
								)}
								style={{ width: `${s.pct}%` }}
							/>
						</div>
						<span className="font-mono text-[11px] text-muted-foreground">T{t}</span>
					</div>
				);
			})}
		</div>
	);
}

const cardGrid = 'grid grid-cols-[repeat(auto-fill,minmax(min(340px,100%),1fr))] gap-3.5';
const summaryGrid = 'grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-5';
const heroClass =
	'flex items-center gap-7 rounded-3xl border bg-card p-7 max-[641px]:gap-[18px] max-[641px]:rounded-[20px] max-[641px]:p-[18px]';
const subjectCardClass =
	'flex flex-col gap-4 rounded-[22px] border bg-card px-[22px] py-5 max-[641px]:gap-3.5 max-[641px]:px-[18px] max-[641px]:py-4';

function HomeSkeleton() {
	return (
		<div aria-busy="true" aria-label="Cargando" className="flex flex-col gap-7 max-[641px]:gap-[18px]">
			<div className={summaryGrid}>
				<div className={heroClass}>
					<Skeleton className="size-[132px] shrink-0 rounded-full max-[641px]:size-[88px]" />
					<div className="flex flex-1 flex-col gap-3.5">
						<Skeleton className="h-8 w-3/4 rounded-[10px]" />
						<Skeleton className="h-4 w-[55%] rounded-[10px]" />
					</div>
				</div>
				<Skeleton className="min-h-[156px] rounded-3xl" />
			</div>
			<div className={cardGrid}>
				{Array.from({ length: 6 }, (_, i) => (
					<div key={i} className={cn(subjectCardClass, 'gap-[18px]')}>
						<div className="flex justify-between gap-4">
							<Skeleton className="h-5 w-3/5 rounded-[10px]" />
							<Skeleton className="h-5 w-9 rounded-[10px]" />
						</div>
						<div className="grid grid-cols-3 gap-1.5">
							{TRIMS.map((t) => (
								<Skeleton key={t} className="h-2 rounded-[10px]" />
							))}
						</div>
					</div>
				))}
			</div>
		</div>
	);
}

function SaveErrorToast({ onClose }: { onClose: () => void }) {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		ref.current?.showPopover();
	}, []);

	return (
		<div
			ref={ref}
			popover="manual"
			role="alert"
			className="fixed top-auto right-auto bottom-6 left-1/2 m-0 flex min-h-[52px] -translate-x-1/2 items-center gap-3 overflow-visible rounded-[14px] border-0 bg-foreground py-0 pr-1.5 pl-4 text-background shadow-2xl animate-in fade-in-0 slide-in-from-bottom-3 motion-reduce:animate-none"
		>
			<span className="text-destructive">
				<HugeiconsIcon icon={AlertCircleIcon} size={18} strokeWidth={2} />
			</span>
			<span className="text-sm font-medium whitespace-nowrap">No se pudo guardar.</span>
			<button
				type="button"
				aria-label="Cerrar"
				onClick={onClose}
				className="flex size-11 items-center justify-center rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
			>
				<HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={2} />
			</button>
		</div>
	);
}

export default function Home() {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);
	const [userId, setUserId] = useState<string | null>(null);
	const [isAdmin, setIsAdmin] = useState(false);
	const [trayecto, setTrayecto] = useState<Trayecto | null>(null);
	const [allSubjects, setAllSubjects] = useState<Subject[]>([]);
	const [hidden, setHidden] = useState<Set<string>>(new Set());
	const [done, setDone] = useState<Set<string>>(new Set());
	const [busy, setBusy] = useState<Set<string>>(new Set());
	const [openSubject, setOpenSubject] = useState<string | null>(null);
	const [subjectOpen, setSubjectOpen] = useState(false);
	const [tab, setTab] = useState(1);
	const [dialog, setDialog] = useState<DialogName | null>(null);
	const [adminChanged, setAdminChanged] = useState(false);
	const [trim, setTrim] = useState(0);
	const [saveError, setSaveError] = useState(0);

	async function load() {
		setLoading(true);
		setError(false);
		const id = await getUserId();
		if (!id) {
			location.replace('/login');
			return;
		}
		try {
			const [profile, data] = await Promise.all([getProfile(), fetchHome(id)]);
			setUserId(id);
			setIsAdmin(profile?.isAdmin ?? false);
			setTrayecto(data.trayecto);
			setAllSubjects(data.subjects);
			setHidden(data.hidden);
			setDone(data.done);
		} catch {
			setError(true);
		} finally {
			setLoading(false);
		}
	}

	useEffect(() => {
		load();
	}, []);

	useEffect(() => {
		if (!saveError) return;
		const timer = setTimeout(() => setSaveError(0), 4000);
		return () => clearTimeout(timer);
	}, [saveError]);

	useEffect(() => {
		const handlers = Object.entries(DIALOG_EVENTS).map(([event, name]) => {
			const handler = () => setDialog(name);
			document.addEventListener(event, handler);
			return [event, handler] as const;
		});
		const onAdminChange = () => setAdminChanged(true);
		document.addEventListener('admin-manage-changed', onAdminChange);
		return () => {
			handlers.forEach(([event, handler]) => document.removeEventListener(event, handler));
			document.removeEventListener('admin-manage-changed', onAdminChange);
		};
	}, []);

	const subjects = allSubjects.filter((s) => !s.hidden);
	const visibleSubjects = subjects.filter((s) => !hidden.has(s.id));
	const hiddenCount = subjects.length - visibleSubjects.length;
	const allTasks = subjects.flatMap((s) => s.tasks);
	const overall = stat(allTasks, done);
	const cards = visibleSubjects.filter((s) => !trim || ofTrim(s.tasks, trim).length > 0);
	const current = visibleSubjects.find((s) => s.id === openSubject);

	async function toggleTask(taskId: string) {
		if (!userId || busy.has(taskId)) return;
		const nowDone = !done.has(taskId);
		const subject = allSubjects.find((s) => s.tasks.some((t) => t.id === taskId));
		if (nowDone && subject?.tasks.every((t) => t.id === taskId || done.has(t.id))) celebrate();
		setDone((prev) => toggled(prev, taskId, nowDone));
		setBusy((prev) => toggled(prev, taskId, true));
		try {
			await setTaskDone(userId, taskId, nowDone);
		} catch {
			setDone((prev) => toggled(prev, taskId, !nowDone));
			setSaveError((n) => n + 1);
		} finally {
			setBusy((prev) => toggled(prev, taskId, false));
		}
	}

	async function togglePersonal(subjectId: string) {
		if (!userId) return;
		const nowHidden = !hidden.has(subjectId);
		setHidden((prev) => toggled(prev, subjectId, nowHidden));
		try {
			await setPersonalHidden(userId, subjectId, nowHidden);
		} catch {
			setHidden((prev) => toggled(prev, subjectId, !nowHidden));
		}
	}

	const saveToast = saveError > 0 && <SaveErrorToast onClose={() => setSaveError(0)} />;

	const closeDialog = () => setDialog(null);
	const closeAdminDialog = () => {
		closeDialog();
		if (adminChanged) location.reload();
	};

	return (
		<>
			<main className="mx-auto flex w-full max-w-[1120px] flex-col gap-7 px-6 pt-10 pb-24 max-[641px]:gap-[18px] max-[641px]:px-4 max-[641px]:pt-5 max-[641px]:pb-18">
				{loading ? (
					<HomeSkeleton />
				) : error ? (
					<div
						role="alert"
						className="flex flex-col items-center gap-4 rounded-3xl border-[1.5px] border-dashed px-6 py-14 text-center"
					>
						<span className="grid size-[52px] place-content-center rounded-2xl bg-danger/15 text-danger">
							<HugeiconsIcon icon={Alert02Icon} size={24} strokeWidth={2} />
						</span>
						<p className="text-base font-medium">No se pudieron cargar los datos.</p>
						<Button onClick={load} className="h-11 px-4 text-[15px] font-semibold hover:bg-primary hover:brightness-110">
							Reintentar
						</Button>
					</div>
				) : (
					<>
						<section className={summaryGrid}>
							<div className={heroClass}>
								<div className="relative size-[132px] shrink-0 max-[641px]:size-[88px]">
									<svg viewBox="0 0 132 132" role="img" aria-label={`${overall.pct} %`} className="size-full">
										<circle cx="66" cy="66" r="56" fill="none" strokeWidth="12" className="stroke-muted" />
										<circle
											cx="66"
											cy="66"
											r="56"
											fill="none"
											strokeWidth="12"
											strokeLinecap={overall.pct > 0 ? 'round' : 'butt'}
											strokeDasharray={`${(RING * overall.pct) / 100} ${RING}`}
											transform="rotate(-90 66 66)"
											className="stroke-primary transition-[stroke-dasharray] duration-400 motion-reduce:transition-none"
										/>
									</svg>
									<span
										aria-hidden="true"
										className="absolute inset-0 flex items-center justify-center font-heading text-[32px] font-bold tracking-[-0.03em] whitespace-nowrap max-[641px]:text-[22px]"
									>
										{overall.pct}%
									</span>
								</div>
								<div className="flex min-w-0 flex-col gap-2.5">
									<h1 className="font-heading text-[32px]/9 font-semibold tracking-[-0.03em] max-[641px]:text-2xl/7">
										{trayecto?.name} <span className="text-muted-foreground">{trayecto?.year}</span>
									</h1>
									<div className="flex flex-wrap gap-x-5 gap-y-1.5 text-[15px]/[22px] text-muted-foreground">
										<span>
											<strong className="font-mono font-semibold text-foreground">{subjects.length}</strong>{' '}
											asignaturas
										</span>
										<span>
											<strong className="font-mono font-semibold text-foreground">{allTasks.length}</strong> tareas
										</span>
									</div>
								</div>
							</div>

							<div
								role="group"
								aria-label="Trimestre"
								className="@container grid grid-cols-4 items-center gap-1 rounded-3xl border bg-card p-3 max-[641px]:rounded-[20px] max-[641px]:p-1.5"
							>
								{FILTERS.map((f) => {
									const s = stat(ofTrim(allTasks, f.value), done);
									return (
										<button
											key={f.value}
											type="button"
											aria-pressed={trim === f.value}
											onClick={() => setTrim(f.value)}
											className="flex flex-col gap-2.5 rounded-2xl border border-transparent p-4 text-left transition-colors outline-none hover:not-aria-pressed:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-accent motion-reduce:transition-none @max-[460px]:gap-1.5 @max-[460px]:rounded-[14px] @max-[460px]:px-2 @max-[460px]:py-2.5"
										>
											<span className="text-[13px]/[18px] font-medium text-muted-foreground">
												<span className="@max-[460px]:hidden">{f.label}</span>
												<span className="@min-[460px]:hidden">{f.short}</span>
											</span>
											<span className="font-heading text-[26px]/[30px] font-semibold tracking-[-0.02em] @max-[460px]:text-lg/[22px]">
												{s.d}/{s.t}
											</span>
											<div className="h-1.5 overflow-hidden rounded-full bg-muted">
												<div
													className="h-full rounded-full bg-primary transition-[width] duration-400 motion-reduce:transition-none"
													style={{ width: `${s.pct}%` }}
												/>
											</div>
										</button>
									);
								})}
							</div>
						</section>

						{hiddenCount > 0 && hiddenCount < subjects.length && (
							<div className="-mt-4 -mb-3 flex justify-end">
								<button
									type="button"
									onClick={() => setDialog('subjects')}
									className="inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
								>
									<HugeiconsIcon icon={ViewOffSlashIcon} size={16} strokeWidth={1.8} />
									{hiddenCount === 1 ? '1 oculta' : `${hiddenCount} ocultas`}
								</button>
							</div>
						)}

						{cards.length > 0 ? (
							<div className={cardGrid}>
								{cards.map((subject) => {
									const s = stat(ofTrim(subject.tasks, trim), done);
									const label = [
										`${subject.name}, ${s.d} de ${s.t} tareas.`,
										...TRIMS.map((t) => `Trimestre ${t}: ${STATUS_LABEL[trimStatus(subject.tasks, t, done)].toLowerCase()}.`),
									].join(' ');
									return (
										<button
											key={subject.id}
											type="button"
											aria-haspopup="dialog"
											aria-label={label}
											onClick={() => {
												setOpenSubject(subject.id);
												setTab(initialTab(subject, done, trim));
												setSubjectOpen(true);
											}}
											className={cn(
												subjectCardClass,
												'text-left transition outline-none hover:-translate-y-0.5 hover:border-primary hover:shadow-lg focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0',
											)}
										>
											<div aria-hidden="true" className="flex items-start justify-between gap-4">
												<h2 className="min-h-11 font-heading text-[17px]/[22px] font-semibold">{subject.name}</h2>
												<span className="shrink-0 font-mono text-sm/[22px] font-medium text-muted-foreground">
													{s.d}/{s.t}
												</span>
											</div>
											<div aria-hidden="true">
												<TrimBars tasks={subject.tasks} done={done} />
											</div>
										</button>
									);
								})}
							</div>
						) : (
							<div className="flex flex-col items-center gap-3.5 rounded-3xl border-[1.5px] border-dashed px-6 py-12 text-center">
								<p className="text-base font-medium">
									{subjects.length === 0
										? 'No hay asignaturas en el trayecto activo.'
										: hiddenCount === subjects.length
											? 'Ocultaste todas las asignaturas.'
											: 'No hay tareas en este trimestre.'}
								</p>
								{subjects.length > 0 && hiddenCount === subjects.length && (
									<Button
										variant="outline"
										onClick={() => setDialog('subjects')}
										className="h-11 bg-card px-4 text-[15px] font-semibold hover:bg-muted"
									>
										Asignaturas
									</Button>
								)}
							</div>
						)}
					</>
				)}
			</main>

			{!subjectOpen && saveToast}

			<TasksPanel
				open={subjectOpen && !!current}
				onClose={() => setSubjectOpen(false)}
				subject={current}
				tab={tab}
				onTabChange={setTab}
				done={done}
				busy={busy}
				onToggle={toggleTask}
			>
				{subjectOpen && saveToast}
			</TasksPanel>

			<SubjectsDialog
				open={dialog === 'subjects'}
				onClose={closeDialog}
				loading={loading}
				subjects={subjects}
				hidden={hidden}
				onToggle={togglePersonal}
			/>

			<ScheduleDialog
				open={dialog === 'schedule'}
				onClose={closeDialog}
				trayecto={trayecto}
				subjects={subjects}
				done={done}
			/>

			{isAdmin && dialog === 'admin-trayectos' && (
				<AdminTrayectosPanel onClose={closeAdminDialog} />
			)}
		</>
	);
}

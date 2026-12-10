import { useState, type FormEvent } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
	Add01Icon,
	Cancel01Icon,
	Delete02Icon,
	Loading03Icon,
	PencilEdit01Icon,
	Tick02Icon,
} from '@hugeicons/core-free-icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ConfirmDialog from '@/components/ConfirmDialog';
import * as data from '@/lib/data';
import { cn } from '@/lib/utils';

export interface Task {
	id: string;
	text: string;
	trimestre: number;
}

export interface Subject {
	id: string;
	name: string;
	tasks: Task[];
}

interface Props {
	trayectoId: string;
	subjects: Subject[];
}

const TRIMESTRES = [1, 2, 3] as const;

export const fieldClass =
	'bg-card text-[15px] md:text-[15px] focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-accent';
export const iconButtonClass = 'size-11 shrink-0 px-0 text-muted-foreground dark:hover:bg-muted';
export const emptyClass =
	'rounded-2xl border-[1.5px] border-dashed py-8 text-center text-sm text-muted-foreground';
const smallFieldClass = cn(fieldClass, 'h-11 rounded-[10px] text-sm md:text-sm');
const smallButtonClass = 'size-11 shrink-0 rounded-[10px] px-0 text-muted-foreground dark:hover:bg-muted';

function Icon({ icon, size = 16 }: { icon: IconSvgElement; size?: number }) {
	return <HugeiconsIcon icon={icon} size={size} strokeWidth={1.8} />;
}

function Spinner({ size = 16 }: { size?: number }) {
	return <HugeiconsIcon icon={Loading03Icon} size={size} strokeWidth={1.8} className="animate-spin" />;
}

function notifyChanged() {
	document.dispatchEvent(new Event('admin-manage-changed'));
}

function TrimSelect({
	value,
	onChange,
	disabled,
}: {
	value: number;
	onChange: (value: number) => void;
	disabled?: boolean;
}) {
	return (
		<select
			value={value}
			disabled={disabled}
			onChange={(event) => onChange(Number(event.target.value))}
			aria-label="Trimestre"
			className="h-11 rounded-[10px] border border-input bg-card px-1.5 text-[13px] outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-accent disabled:opacity-50"
		>
			<option value={1}>T1</option>
			<option value={2}>T2</option>
			<option value={3}>T3</option>
		</select>
	);
}

interface SubjectCardProps {
	subject: Subject;
	onRename: (name: string) => Promise<void>;
	onDelete: () => Promise<void>;
	onAddTask: (text: string, trimestre: number) => Promise<void>;
	onEditTask: (taskId: string, text: string, trimestre: number) => Promise<void>;
	onDeleteTask: (taskId: string) => Promise<void>;
}

function SubjectCard({
	subject,
	onRename,
	onDelete,
	onAddTask,
	onEditTask,
	onDeleteTask,
}: SubjectCardProps) {
	const [editing, setEditing] = useState(false);
	const [name, setName] = useState(subject.name);
	const [drafts, setDrafts] = useState<Record<number, string>>({});
	const [editingTask, setEditingTask] = useState<string | null>(null);
	const [taskText, setTaskText] = useState('');
	const [taskTrim, setTaskTrim] = useState(1);
	const [error, setError] = useState<string | null>(null);
	const [pending, setPending] = useState<string | null>(null);
	const [confirming, setConfirming] = useState(false);
	const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
	const busy = pending !== null;

	function startEdit() {
		setName(subject.name);
		setEditing(true);
	}

	function setDraft(trimestre: number, value: string) {
		setDrafts((prev) => ({ ...prev, [trimestre]: value }));
	}

	async function saveName(event: FormEvent) {
		event.preventDefault();
		const value = name.trim();
		if (!value || busy) return;
		setPending('rename');
		setError(null);
		try {
			await onRename(value);
			setEditing(false);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Error');
		} finally {
			setPending(null);
		}
	}

	async function handleDelete() {
		setConfirming(false);
		setPending('delete');
		setError(null);
		try {
			await onDelete();
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Error');
			setPending(null);
		}
	}

	async function submitTask(event: FormEvent, trimestre: number) {
		event.preventDefault();
		const text = (drafts[trimestre] ?? '').trim();
		if (!text || busy) return;
		setPending(`add-${trimestre}`);
		setError(null);
		try {
			await onAddTask(text, trimestre);
			setDraft(trimestre, '');
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Error');
		} finally {
			setPending(null);
		}
	}

	function startEditTask(task: Task) {
		setTaskText(task.text);
		setTaskTrim(task.trimestre);
		setEditingTask(task.id);
	}

	async function saveTask(event: FormEvent) {
		event.preventDefault();
		const text = taskText.trim();
		if (!text || !editingTask || busy) return;
		setPending('edit-task');
		setError(null);
		try {
			await onEditTask(editingTask, text, taskTrim);
			setEditingTask(null);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Error');
		} finally {
			setPending(null);
		}
	}

	async function removeTask(task: Task) {
		setTaskToDelete(null);
		setPending(`delete-task-${task.id}`);
		setError(null);
		try {
			await onDeleteTask(task.id);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Error');
		} finally {
			setPending(null);
		}
	}

	return (
		<li className="overflow-hidden rounded-[20px] border bg-card">
			<div className="flex items-center gap-1 border-b py-2 pr-2 pl-[18px]">
				{editing ? (
					<form onSubmit={saveName} className="flex flex-1 items-center gap-1">
						<Input
							value={name}
							onChange={(event) => setName(event.target.value)}
							aria-label="Nombre de la asignatura"
							className={cn(fieldClass, 'h-10 flex-1')}
							autoFocus
						/>
						<Button variant="ghost" type="submit" aria-label="Guardar" disabled={busy} className={iconButtonClass}>
							{pending === 'rename' ? <Spinner size={18} /> : <Icon icon={Tick02Icon} size={18} />}
						</Button>
						<Button
							variant="ghost"
							type="button"
							aria-label="Cancelar"
							disabled={busy}
							onClick={() => setEditing(false)}
							className={iconButtonClass}
						>
							<Icon icon={Cancel01Icon} size={18} />
						</Button>
					</form>
				) : (
					<>
						<h3 className="min-w-0 flex-1 font-heading text-base/[22px] font-semibold">{subject.name}</h3>
						<Button variant="ghost" aria-label={`Editar ${subject.name}`} onClick={startEdit} className={iconButtonClass}>
							<Icon icon={PencilEdit01Icon} size={18} />
						</Button>
						<Button
							variant="ghost"
							aria-label={`Eliminar ${subject.name}`}
							onClick={() => setConfirming(true)}
							disabled={busy}
							className={iconButtonClass}
						>
							{pending === 'delete' ? <Spinner size={18} /> : <Icon icon={Delete02Icon} size={18} />}
						</Button>
					</>
				)}
			</div>

			<div className="grid grid-cols-3 divide-x max-[641px]:grid-cols-1 max-[641px]:divide-x-0 max-[641px]:divide-y">
				{TRIMESTRES.map((trimestre) => {
					const tasks = subject.tasks.filter((task) => task.trimestre === trimestre);

					return (
						<div key={trimestre} className="flex flex-col gap-2 px-4 py-3.5">
							<span className="text-xs font-medium text-muted-foreground">Trimestre {trimestre}</span>

							{tasks.map((task) =>
								editingTask === task.id ? (
									<form key={task.id} onSubmit={saveTask} className="flex items-center gap-1">
										<Input
											value={taskText}
											onChange={(event) => setTaskText(event.target.value)}
											aria-label="Tarea"
											className={cn(smallFieldClass, 'flex-1')}
											autoFocus
										/>
										<TrimSelect value={taskTrim} onChange={setTaskTrim} disabled={busy} />
										<Button variant="ghost" type="submit" aria-label="Guardar" disabled={busy} className={smallButtonClass}>
											{pending === 'edit-task' ? <Spinner size={14} /> : <Icon icon={Tick02Icon} size={14} />}
										</Button>
										<Button
											variant="ghost"
											type="button"
											aria-label="Cancelar"
											disabled={busy}
											onClick={() => setEditingTask(null)}
											className={smallButtonClass}
										>
											<Icon icon={Cancel01Icon} size={14} />
										</Button>
									</form>
								) : (
									<div key={task.id} className="flex min-h-11 items-center gap-0.5 rounded-[10px] bg-muted pl-3 text-sm">
										<span className="min-w-0 flex-1">{task.text}</span>
										<Button
											variant="ghost"
											aria-label={`Editar ${task.text}`}
											onClick={() => startEditTask(task)}
											className={cn(smallButtonClass, 'hover:bg-background dark:hover:bg-background')}
										>
											<Icon icon={PencilEdit01Icon} size={14} />
										</Button>
										<Button
											variant="ghost"
											aria-label={`Eliminar ${task.text}`}
											onClick={() => setTaskToDelete(task)}
											disabled={busy}
											className={cn(smallButtonClass, 'hover:bg-background dark:hover:bg-background')}
										>
											{pending === `delete-task-${task.id}` ? (
												<Spinner size={14} />
											) : (
												<Icon icon={Cancel01Icon} size={14} />
											)}
										</Button>
									</div>
								),
							)}

							<form onSubmit={(event) => submitTask(event, trimestre)}>
								<Input
									value={drafts[trimestre] ?? ''}
									onChange={(event) => setDraft(trimestre, event.target.value)}
									placeholder="Agregar tarea"
									aria-label={`Agregar tarea al trimestre ${trimestre}`}
									readOnly={pending === `add-${trimestre}`}
									className={cn(smallFieldClass, 'border-dashed')}
								/>
							</form>
						</div>
					);
				})}
			</div>

			{error && <p className="border-t px-[18px] py-2 text-xs text-destructive">{error}</p>}

			<ConfirmDialog
				open={confirming}
				message={`¿Eliminar la asignatura "${subject.name}" y todas sus tareas?`}
				onCancel={() => setConfirming(false)}
				onConfirm={handleDelete}
			/>
			<ConfirmDialog
				open={taskToDelete !== null}
				message={`¿Eliminar la tarea "${taskToDelete?.text}"?`}
				onCancel={() => setTaskToDelete(null)}
				onConfirm={() => taskToDelete && removeTask(taskToDelete)}
			/>
		</li>
	);
}

export default function AdminManagePanel({ trayectoId, subjects: initial }: Props) {
	const [subjects, setSubjects] = useState<Subject[]>(initial);
	const [newName, setNewName] = useState('');
	const [error, setError] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);

	async function addSubject(event: FormEvent) {
		event.preventDefault();
		const name = newName.trim();
		if (!name || busy) return;
		setBusy(true);
		setError(null);
		try {
			const subject = await data.createSubject(trayectoId, name);
			setSubjects((prev) => [...prev, { id: subject.id, name: subject.name, tasks: [] }]);
			setNewName('');
			notifyChanged();
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Error');
		} finally {
			setBusy(false);
		}
	}

	async function renameSubject(id: string, name: string) {
		await data.updateSubject(id, name);
		setSubjects((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
		notifyChanged();
	}

	async function deleteSubject(id: string) {
		await data.deleteSubject(id);
		setSubjects((prev) => prev.filter((s) => s.id !== id));
		notifyChanged();
	}

	async function addTask(subjectId: string, text: string, trimestre: number) {
		const task = await data.createTask(subjectId, text, trimestre);
		setSubjects((prev) =>
			prev.map((s) => (s.id === subjectId ? { ...s, tasks: [...s.tasks, task] } : s)),
		);
		notifyChanged();
	}

	async function editTask(taskId: string, text: string, trimestre: number) {
		await data.updateTask(taskId, text, trimestre);
		setSubjects((prev) =>
			prev.map((s) => ({
				...s,
				tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, text, trimestre } : t)),
			})),
		);
		notifyChanged();
	}

	async function deleteTask(taskId: string) {
		await data.deleteTask(taskId);
		setSubjects((prev) =>
			prev.map((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== taskId) })),
		);
		notifyChanged();
	}

	return (
		<div className="flex flex-col gap-4">
			<p className="text-sm text-muted-foreground">Los cambios en asignaturas y tareas afectan a todos los usuarios.</p>

			<form onSubmit={addSubject} className="flex flex-wrap gap-2">
				<Input
					value={newName}
					onChange={(event) => setNewName(event.target.value)}
					placeholder="Nombre de la nueva asignatura"
					aria-label="Nombre de la nueva asignatura"
					className={cn(fieldClass, 'min-w-[220px] flex-1 basis-[220px]')}
				/>
				<Button type="submit" disabled={busy} className="h-11 gap-2 px-4 text-[15px] font-semibold">
					{busy ? <Spinner size={18} /> : <Icon icon={Add01Icon} size={18} />}
					Agregar
				</Button>
			</form>

			{error && <p className="text-sm text-destructive">{error}</p>}

			{subjects.length === 0 ? (
				<p className={emptyClass}>No hay asignaturas en este trayecto.</p>
			) : (
				<ul className="flex flex-col gap-4">
					{subjects.map((subject) => (
						<SubjectCard
							key={subject.id}
							subject={subject}
							onRename={(name) => renameSubject(subject.id, name)}
							onDelete={() => deleteSubject(subject.id)}
							onAddTask={(text, trimestre) => addTask(subject.id, text, trimestre)}
							onEditTask={editTask}
							onDeleteTask={deleteTask}
						/>
					))}
				</ul>
			)}
		</div>
	);
}

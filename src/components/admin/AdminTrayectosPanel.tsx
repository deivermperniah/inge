import { useEffect, useState, type FormEvent } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
	Add01Icon,
	ArrowLeft01Icon,
	Calendar03Icon,
	Cancel01Icon,
	Delete02Icon,
	Loading03Icon,
	PencilEdit01Icon,
	Tick02Icon,
} from '@hugeicons/core-free-icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import ConfirmDialog from '@/components/ConfirmDialog';
import Modal from '@/components/Modal';
import AdminManagePanel, { emptyClass, fieldClass, iconButtonClass } from './AdminManagePanel';
import * as data from '@/lib/data';
import { cn } from '@/lib/utils';

function Icon({ icon, size = 16 }: { icon: IconSvgElement; size?: number }) {
	return <HugeiconsIcon icon={icon} size={size} strokeWidth={1.8} />;
}

function Spinner({ size = 16 }: { size?: number }) {
	return <HugeiconsIcon icon={Loading03Icon} size={size} strokeWidth={1.8} className="animate-spin" />;
}

function notifyChanged() {
	document.dispatchEvent(new Event('admin-manage-changed'));
}

function SubjectsSkeleton() {
	return (
		<div className="flex flex-col gap-4">
			{[1, 2, 3].map((card) => (
				<div key={card} className="overflow-hidden rounded-[20px] border bg-card">
					<div className="flex items-center border-b py-4 pr-2 pl-[18px]">
						<Skeleton className="h-5 w-1/3 rounded-[10px]" />
					</div>
					<div className="grid grid-cols-3 max-[641px]:grid-cols-1">
						{[1, 2, 3].map((col) => (
							<div key={col} className="flex flex-col gap-2 px-4 py-3.5">
								<Skeleton className="h-3 w-20 rounded-[10px]" />
								<Skeleton className="h-9 rounded-[10px]" />
							</div>
						))}
					</div>
				</div>
			))}
		</div>
	);
}

const errorText = (err: unknown) => (err instanceof Error ? err.message : 'Error');

function TrayectoFields({
	year,
	name,
	onYear,
	onName,
	yearClass,
}: {
	year: string;
	name: string;
	yearClass: string;
	onYear: (value: string) => void;
	onName: (value: string) => void;
}) {
	return (
		<>
			<Input
				type="number"
				value={year}
				onChange={(event) => onYear(event.target.value)}
				placeholder="Año"
				aria-label="Año"
				className={cn(fieldClass, yearClass)}
			/>
			<Input
				value={name}
				onChange={(event) => onName(event.target.value)}
				placeholder="Nombre (p. ej. Trayecto III)"
				aria-label="Nombre"
				className={cn(fieldClass, 'min-w-40 flex-1 basis-40')}
			/>
		</>
	);
}

export default function AdminTrayectosPanel({ onClose }: { onClose: () => void }) {
	const [trayectos, setTrayectos] = useState<data.AdminTrayecto[] | null>(null);
	const [selected, setSelected] = useState<data.AdminTrayecto | null>(null);
	const [subjects, setSubjects] = useState<data.Subject[] | null>(null);
	const [newYear, setNewYear] = useState(String(new Date().getFullYear()));
	const [newName, setNewName] = useState('');
	const [editing, setEditing] = useState<string | null>(null);
	const [editYear, setEditYear] = useState('');
	const [editName, setEditName] = useState('');
	const [pending, setPending] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [toDelete, setToDelete] = useState<data.AdminTrayecto | null>(null);
	const busy = pending !== null;

	useEffect(() => {
		data.fetchTrayectos().then(setTrayectos, (err) => setError(errorText(err)));
	}, []);

	async function run(key: string, action: () => Promise<void>) {
		setPending(key);
		setError(null);
		try {
			await action();
			notifyChanged();
		} catch (err) {
			setError(errorText(err));
		} finally {
			setPending(null);
		}
	}

	function addTrayecto(event: FormEvent) {
		event.preventDefault();
		const year = Number(newYear);
		const name = newName.trim();
		if (!year || !name || busy) return;
		run('add', async () => {
			const trayecto = await data.createTrayecto(year, name);
			setTrayectos((prev) => [trayecto, ...(prev ?? [])].sort((a, b) => b.year - a.year));
			setNewName('');
		});
	}

	function startEdit(trayecto: data.AdminTrayecto) {
		setEditYear(String(trayecto.year));
		setEditName(trayecto.name);
		setEditing(trayecto.id);
	}

	function saveEdit(event: FormEvent) {
		event.preventDefault();
		const year = Number(editYear);
		const name = editName.trim();
		if (!editing || !year || !name || busy) return;
		const id = editing;
		run('edit', async () => {
			await data.updateTrayecto(id, year, name);
			setTrayectos((prev) =>
				(prev ?? []).map((t) => (t.id === id ? { ...t, year, name } : t)).sort((a, b) => b.year - a.year),
			);
			setEditing(null);
		});
	}

	function remove(trayecto: data.AdminTrayecto) {
		setToDelete(null);
		run(`delete-${trayecto.id}`, async () => {
			await data.deleteTrayecto(trayecto.id);
			setTrayectos((prev) => (prev ?? []).filter((t) => t.id !== trayecto.id));
		});
	}

	function activate(trayecto: data.AdminTrayecto) {
		run(`active-${trayecto.id}`, async () => {
			await data.setActiveTrayecto(trayecto.id);
			setTrayectos((prev) => (prev ?? []).map((t) => ({ ...t, active: t.id === trayecto.id })));
		});
	}

	async function open(trayecto: data.AdminTrayecto) {
		setSelected(trayecto);
		setSubjects(null);
		setError(null);
		try {
			setSubjects(await data.fetchTrayectoSubjects(trayecto.id));
		} catch (err) {
			setError(errorText(err));
		}
	}

	const content = selected ? (
		<div className="flex flex-col gap-4">
			{error && <p className="text-sm text-destructive">{error}</p>}
			{subjects === null ? (
				!error && <SubjectsSkeleton />
			) : (
				<AdminManagePanel trayectoId={selected.id} subjects={subjects} />
			)}
		</div>
	) : (
		<div className="flex flex-col gap-4">
			<p className="text-sm text-muted-foreground">Todos los usuarios ven el trayecto activo.</p>

			<form onSubmit={addTrayecto} className="flex flex-wrap gap-2">
				<TrayectoFields
					year={newYear}
					name={newName}
					onYear={setNewYear}
					onName={setNewName}
					yearClass="w-[110px]"
				/>
				<Button type="submit" disabled={busy} className="h-11 gap-2 px-4 text-[15px] font-semibold">
					{pending === 'add' ? <Spinner size={18} /> : <Icon icon={Add01Icon} size={18} />}
					Agregar
				</Button>
			</form>

			{error && <p className="text-sm text-destructive">{error}</p>}

			{trayectos === null ? (
				!error && (
					<div className="flex flex-col gap-2.5">
						{[1, 2].map((row) => (
							<Skeleton key={row} className="h-16 rounded-[20px]" />
						))}
					</div>
				)
			) : trayectos.length === 0 ? (
				<p className={emptyClass}>No hay trayectos.</p>
			) : (
				<ul className="flex flex-col gap-2.5">
					{trayectos.map((trayecto) => {
						const rowButton = cn(
							'size-11 shrink-0 px-0',
							trayecto.active
								? 'bg-white/16 text-inherit hover:bg-white/25 hover:text-inherit dark:hover:bg-white/25'
								: 'text-muted-foreground dark:hover:bg-muted',
						);
						return (
							<li
								key={trayecto.id}
								className={cn(
									'flex flex-wrap items-center gap-2 rounded-[20px] py-2.5 pr-2.5 pl-[18px] max-[641px]:justify-end',
									trayecto.active ? 'bg-primary text-primary-foreground' : 'border bg-card',
								)}
							>
								{editing === trayecto.id ? (
									<form onSubmit={saveEdit} className="flex flex-1 flex-wrap items-center justify-end gap-2">
										<TrayectoFields
											year={editYear}
											name={editName}
											onYear={setEditYear}
											onName={setEditName}
											yearClass="w-[100px]"
										/>
										<Button
											variant="ghost"
											type="submit"
											aria-label="Guardar"
											disabled={busy}
											className={rowButton}
										>
											{pending === 'edit' ? <Spinner size={18} /> : <Icon icon={Tick02Icon} size={18} />}
										</Button>
										<Button
											variant="ghost"
											type="button"
											aria-label="Cancelar"
											disabled={busy}
											onClick={() => setEditing(null)}
											className={rowButton}
										>
											<Icon icon={Cancel01Icon} size={18} />
										</Button>
									</form>
								) : (
									<>
										<button
											type="button"
											onClick={() => open(trayecto)}
											className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-[10px] text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 max-[641px]:basis-full"
										>
											<span className="shrink-0 opacity-80">
												<Icon icon={Calendar03Icon} size={18} />
											</span>
											<span className="truncate font-heading text-[17px] font-semibold">{trayecto.name}</span>
											<span className="font-mono text-sm opacity-80">{trayecto.year}</span>
										</button>
										{trayecto.active ? (
											<span className="inline-flex h-6 items-center rounded-full bg-white/15 px-2.5 text-xs font-semibold whitespace-nowrap">
												Activo
											</span>
										) : (
											<Button
												variant="outline"
												disabled={busy}
												onClick={() => activate(trayecto)}
												className="h-11 gap-1.5 rounded-[10px] bg-card px-3 text-sm font-semibold hover:bg-muted"
											>
												{pending === `active-${trayecto.id}` && <Spinner size={14} />}
												Activar
											</Button>
										)}
										<Button
											variant="ghost"
											aria-label={`Editar ${trayecto.name}`}
											onClick={() => startEdit(trayecto)}
											className={rowButton}
										>
											<Icon icon={PencilEdit01Icon} size={18} />
										</Button>
										<Button
											variant="ghost"
											aria-label={`Eliminar ${trayecto.name}`}
											onClick={() => setToDelete(trayecto)}
											disabled={busy}
											className={rowButton}
										>
											{pending === `delete-${trayecto.id}` ? (
												<Spinner size={18} />
											) : (
												<Icon icon={Delete02Icon} size={18} />
											)}
										</Button>
									</>
								)}
							</li>
						);
					})}
				</ul>
			)}
			<ConfirmDialog
				open={toDelete !== null}
				message={`¿Eliminar "${toDelete?.name} ${toDelete?.year}" con todas sus asignaturas y tareas?`}
				onCancel={() => setToDelete(null)}
				onConfirm={() => toDelete && remove(toDelete)}
			/>
		</div>
	);

	return (
		<Modal
			open
			onClose={onClose}
			title={selected ? `${selected.name} ${selected.year}` : 'Trayectos'}
			size={selected ? 'wide' : 'md'}
			headerStart={
				selected && (
					<Button
						variant="ghost"
						aria-label="Volver a trayectos"
						onClick={() => setSelected(null)}
						className={iconButtonClass}
					>
						<Icon icon={ArrowLeft01Icon} size={20} />
					</Button>
				)
			}
			headerExtra={
				selected?.active && (
					<span className="inline-flex h-6 items-center rounded-full bg-accent px-2.5 text-xs font-semibold text-accent-foreground">
						Activo
					</span>
				)
			}
		>
			{content}
		</Modal>
	);
}

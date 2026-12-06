import { useEffect, useState, type FormEvent } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
	Add01Icon,
	ArrowLeft01Icon,
	Calendar03Icon,
	Cancel01Icon,
	Delete02Icon,
	InformationCircleIcon,
	Loading03Icon,
	PencilEdit01Icon,
	Tick02Icon,
} from '@hugeicons/core-free-icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import RowsSkeleton from '@/components/home/RowsSkeleton';
import AdminManagePanel from './AdminManagePanel';
import * as data from '@/lib/data';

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
		<ul className="flex flex-col gap-3">
			{[1, 2, 3].map((card) => (
				<li key={card} className="overflow-hidden rounded-lg border bg-card">
					<div className="flex items-center gap-2 border-b px-3 py-2.5">
						<Skeleton className="size-4 rounded-md" />
						<Skeleton className="h-4 w-1/3 rounded-md" />
					</div>
					<div className="grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
						{[1, 2, 3].map((col) => (
							<div key={col} className="flex flex-col gap-2 px-2.5 py-2">
								<Skeleton className="h-3 w-20 rounded-md" />
								<Skeleton className="h-4 w-full rounded-md" />
								<Skeleton className="h-4 w-2/3 rounded-md" />
							</div>
						))}
					</div>
				</li>
			))}
		</ul>
	);
}

const errorText = (err: unknown) => (err instanceof Error ? err.message : 'Error');

function TrayectoFields({
	year,
	name,
	onYear,
	onName,
}: {
	year: string;
	name: string;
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
				className="h-9 w-24"
			/>
			<Input
				value={name}
				onChange={(event) => onName(event.target.value)}
				placeholder="Nombre (p. ej. Trayecto III)"
				aria-label="Nombre"
				className="h-9"
			/>
		</>
	);
}

export default function AdminTrayectosPanel() {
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
		if (!confirm(`¿Eliminar "${trayecto.name} ${trayecto.year}" con todas sus asignaturas y tareas?`)) return;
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

	if (selected) {
		return (
			<div className="flex flex-col gap-4">
				<div className="flex items-center gap-2">
					<Button
						size="icon-sm"
						variant="ghost"
						aria-label="Volver a trayectos"
						onClick={() => setSelected(null)}
						className="text-muted-foreground hover:text-foreground"
					>
						<Icon icon={ArrowLeft01Icon} />
					</Button>
					<span className="text-sm font-medium">
						{selected.name} <span className="tabular-nums text-muted-foreground">{selected.year}</span>
					</span>
					{selected.active && <Badge>Activo</Badge>}
				</div>
				{error && <p className="text-sm text-destructive">{error}</p>}
				{subjects === null ? (
					!error && <SubjectsSkeleton />
				) : (
					<AdminManagePanel trayectoId={selected.id} subjects={subjects} />
				)}
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-4">
			<p className="flex items-center gap-2 text-sm text-muted-foreground">
				<Icon icon={InformationCircleIcon} size={14} />
				Todos los usuarios ven el trayecto activo.
			</p>

			<form onSubmit={addTrayecto} className="flex items-center gap-2">
				<TrayectoFields year={newYear} name={newName} onYear={setNewYear} onName={setNewName} />
				<Button type="submit" disabled={busy}>
					{pending === 'add' ? <Spinner /> : <Icon icon={Add01Icon} />}
					Agregar
				</Button>
			</form>

			{error && <p className="text-sm text-destructive">{error}</p>}

			{trayectos === null ? (
				!error && <RowsSkeleton rows={4} />
			) : trayectos.length === 0 ? (
				<p className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
					No hay trayectos.
				</p>
			) : (
				<ul className="divide-y overflow-hidden rounded-lg border bg-card">
					{trayectos.map((trayecto) => (
						<li key={trayecto.id} className="flex items-center gap-2 px-3 py-2.5 transition-colors hover:bg-muted">
							{editing === trayecto.id ? (
								<form onSubmit={saveEdit} className="flex flex-1 items-center gap-2">
									<TrayectoFields
										year={editYear}
										name={editName}
										onYear={setEditYear}
										onName={setEditName}
									/>
									<Button
										size="icon-sm"
										variant="ghost"
										type="submit"
										aria-label="Guardar"
										disabled={busy}
										className="text-muted-foreground hover:text-foreground"
									>
										{pending === 'edit' ? <Spinner /> : <Icon icon={Tick02Icon} />}
									</Button>
									<Button
										size="icon-sm"
										variant="ghost"
										type="button"
										aria-label="Cancelar"
										disabled={busy}
										onClick={() => setEditing(null)}
										className="text-muted-foreground hover:text-foreground"
									>
										<Icon icon={Cancel01Icon} />
									</Button>
								</form>
							) : (
								<>
									<button
										type="button"
										onClick={() => open(trayecto)}
										className="-my-2.5 -ml-3 flex min-w-0 flex-1 items-center gap-2 self-stretch rounded-md py-2.5 pl-3 text-left text-sm outline-none transition-colors hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
									>
										<span className="text-muted-foreground">
											<Icon icon={Calendar03Icon} size={15} />
										</span>
										<span className="truncate font-medium">{trayecto.name}</span>
										<span className="tabular-nums text-muted-foreground">{trayecto.year}</span>
									</button>
									{trayecto.active ? (
										<Badge>Activo</Badge>
									) : (
										<Button
											size="sm"
											variant="outline"
											disabled={busy}
											onClick={() => activate(trayecto)}
										>
											{pending === `active-${trayecto.id}` && <Spinner size={14} />}
											Activar
										</Button>
									)}
									<Button
										size="icon-sm"
										variant="ghost"
										aria-label={`Editar ${trayecto.name}`}
										onClick={() => startEdit(trayecto)}
										className="text-muted-foreground hover:text-foreground"
									>
										<Icon icon={PencilEdit01Icon} />
									</Button>
									<Button
										size="icon-sm"
										variant="ghost"
										aria-label={`Eliminar ${trayecto.name}`}
										onClick={() => remove(trayecto)}
										disabled={busy}
										className="text-muted-foreground hover:text-destructive"
									>
										{pending === `delete-${trayecto.id}` ? <Spinner /> : <Icon icon={Delete02Icon} />}
									</Button>
								</>
							)}
						</li>
					))}
				</ul>
			)}
		</div>
	);
}

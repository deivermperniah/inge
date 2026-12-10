import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ViewIcon, ViewOffSlashIcon } from '@hugeicons/core-free-icons';
import Modal from '@/components/Modal';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface Props {
	open: boolean;
	onClose: () => void;
	loading: boolean;
	subjects: { id: string; name: string }[];
	hidden: Set<string>;
	onToggle: (subjectId: string) => Promise<void>;
}

const gridClass = 'grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-2.5';

export default function SubjectsDialog({ open, onClose, loading, subjects, hidden, onToggle }: Props) {
	const [pending, setPending] = useState<Set<string>>(new Set());
	const visibleCount = subjects.filter((s) => !hidden.has(s.id)).length;

	async function toggle(id: string) {
		setPending((prev) => new Set(prev).add(id));
		await onToggle(id);
		setPending((prev) => {
			const next = new Set(prev);
			next.delete(id);
			return next;
		});
	}

	return (
		<Modal
			open={open}
			onClose={onClose}
			title="Asignaturas"
			size="lg"
			headerExtra={
				!loading && (
					<span className="font-mono text-[13px] text-muted-foreground">
						{visibleCount}/{subjects.length}
					</span>
				)
			}
		>
			<div className="flex flex-col gap-[18px]">
				<p className="text-sm text-muted-foreground">
					Puedes ocultar una asignatura para que no aparezca en tu inicio.
				</p>

				{loading ? (
					<div className={gridClass}>
						{Array.from({ length: 6 }, (_, i) => (
							<Skeleton key={i} className="h-16 rounded-2xl" />
						))}
					</div>
				) : subjects.length === 0 ? (
					<p className="rounded-3xl border-[1.5px] border-dashed px-6 py-10 text-center text-sm text-muted-foreground">
						No hay asignaturas en el trayecto activo.
					</p>
				) : (
					<div className={gridClass}>
						{subjects.map((subject) => {
							const isHidden = hidden.has(subject.id);
							return (
								<button
									key={subject.id}
									type="button"
									aria-pressed={!isHidden}
									aria-label={`Mostrar ${subject.name}`}
									disabled={pending.has(subject.id)}
									onClick={() => toggle(subject.id)}
									className={cn(
										'flex min-h-16 items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-colors outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 motion-reduce:transition-none',
										isHidden ? 'border-dashed bg-muted' : 'bg-card',
									)}
								>
									<span
										className={cn(
											'min-w-0 flex-1 text-sm/[18px] font-medium',
											isHidden && 'text-muted-foreground line-through',
										)}
									>
										{subject.name}
									</span>
									<span
										className={cn(
											'grid size-9 shrink-0 place-content-center rounded-[10px]',
											isHidden ? 'text-muted-foreground' : 'bg-accent text-accent-foreground',
										)}
									>
										<HugeiconsIcon icon={isHidden ? ViewOffSlashIcon : ViewIcon} size={18} strokeWidth={1.8} />
									</span>
								</button>
							);
						})}
					</div>
				)}
			</div>
		</Modal>
	);
}

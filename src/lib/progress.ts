export type TrimStatus = 'none' | 'pending' | 'progress' | 'complete';

export function trimStatus(
	tasks: { id: string; trimestre: number }[],
	trimestre: number,
	done: Set<string>,
): TrimStatus {
	const ofTrim = tasks.filter((task) => task.trimestre === trimestre);
	if (ofTrim.length === 0) return 'none';
	const doneCount = ofTrim.filter((task) => done.has(task.id)).length;
	if (doneCount === 0) return 'pending';
	if (doneCount === ofTrim.length) return 'complete';
	return 'progress';
}

export const STATUS_LABEL: Record<TrimStatus, string> = {
	none: 'Sin tareas',
	pending: 'Pendiente',
	progress: 'En progreso',
	complete: 'Completo',
};

export const cellClass: Record<TrimStatus, string> = {
	none: 'border-[1.5px] border-dashed border-border',
	pending: 'bg-danger/15 text-danger-ink',
	progress: 'bg-primary/15 text-accent-foreground',
	complete: 'bg-success/15 text-success-ink',
};

export const legendClass: Record<TrimStatus, string> = {
	none: 'border-dashed border-muted-foreground',
	pending: 'border-danger bg-danger/15',
	progress: 'border-primary bg-primary/15',
	complete: 'border-success bg-success/15',
};

import Modal from '@/components/Modal';
import { cellClass, legendClass, STATUS_LABEL, trimStatus, type TrimStatus } from '@/lib/progress';
import type { Subject, Trayecto } from '@/lib/data';
import { cn, trayectoTitle } from '@/lib/utils';

interface Props {
	open: boolean;
	onClose: () => void;
	trayecto: Trayecto | null;
	subjects: Subject[];
	done: Set<string>;
}

const LEGEND: TrimStatus[] = ['pending', 'progress', 'complete', 'none'];
const gridClass = 'grid grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))] gap-2 max-[641px]:grid-cols-3';

export default function ScheduleDialog({ open, onClose, trayecto, subjects, done }: Props) {
	return (
		<Modal open={open} onClose={onClose} title={trayecto ? `${trayectoTitle(trayecto.name)} ${trayecto.year}` : undefined} size="xl">
			<div className="flex flex-col gap-2">
				<div className="flex flex-wrap gap-x-[18px] gap-y-2 px-1 pb-2.5 text-[13px] text-muted-foreground">
					{LEGEND.map((status) => (
						<span key={status} className="inline-flex items-center gap-2">
							<span className={cn('size-3.5 rounded-[4px] border-[1.5px]', legendClass[status])} />
							{STATUS_LABEL[status]}
						</span>
					))}
				</div>

				<div className={cn(gridClass, 'px-3 pb-1 text-xs font-medium text-muted-foreground')}>
					<span className="max-[641px]:hidden">Unidad curricular</span>
					{[1, 2, 3].map((t) => (
						<span key={t} className="text-center">
							Trimestre {t}
						</span>
					))}
				</div>

				{subjects.map((subject) => (
					<div key={subject.id} className={cn(gridClass, 'items-center rounded-2xl border bg-card px-3 py-2')}>
						<span className="text-sm/[18px] font-medium max-[641px]:col-span-full">{subject.name}</span>
						{[1, 2, 3].map((t) => {
							const status = trimStatus(subject.tasks, t, done);
							const tasks = subject.tasks.filter((task) => task.trimestre === t);
							return (
								<div
									key={t}
									role="img"
									aria-label={`Trimestre ${t}: ${STATUS_LABEL[status]}`}
									className={cn(
										'flex h-9 items-center justify-center rounded-[10px] font-mono text-xs font-medium',
										cellClass[status],
									)}
								>
									{tasks.length > 0 && `${tasks.filter((task) => done.has(task.id)).length}/${tasks.length}`}
								</div>
							);
						})}
					</div>
				))}
			</div>
		</Modal>
	);
}

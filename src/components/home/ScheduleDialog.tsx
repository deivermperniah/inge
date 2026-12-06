import Modal from '@/components/Modal';
import { SCHEDULE } from '@/data/schedule';
import { cellClass, trimStatus } from '@/lib/progress';
import type { Subject } from '@/lib/data';

interface Props {
	open: boolean;
	onClose: () => void;
	subjects: Subject[];
	done: Set<string>;
}

const teachers = (name: string) => {
	const row = SCHEDULE.find((r) => r.subject === name);
	const cells = row?.cells.flatMap((cell) => Array.from({ length: cell.span ?? 1 }, () => cell.text)) ?? [];
	return [0, 1, 2].map((i) => cells[i] ?? '');
};

export default function ScheduleDialog({ open, onClose, subjects, done }: Props) {
	return (
		<Modal open={open} onClose={onClose} title="Trayecto III 2026" size="xl">
			<div className="overflow-x-auto rounded-lg border border-border">
				<table className="w-full table-fixed border-collapse text-sm">
					<thead>
						<tr className="border-b border-border">
							<th className="w-1/2 border-r border-border px-2 py-2 text-left sm:w-[40%] sm:px-3 text-xs font-medium text-muted-foreground">
								Unidad curricular
							</th>
							{[1, 2, 3].map((t) => (
								<th
									key={t}
									className="border-r border-border px-1 py-2 text-center text-xs font-medium text-muted-foreground last:border-r-0 sm:px-3"
								>
									<span className="hidden sm:inline">Trimestre </span>
									<span className="sm:hidden">T</span>
									{t}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{subjects.map((subject) => (
							<tr key={subject.id} className="border-b border-border last:border-b-0">
								<td className="border-r border-border px-2 py-2 text-sm font-medium sm:px-3">
									{subject.name}
								</td>
								{teachers(subject.name).map((text, idx) => {
									const status = trimStatus(subject.tasks, idx + 1, done);
									return (
										<td
											key={idx}
											className={`h-9 border-r border-border px-3 py-2 last:border-r-0 ${cellClass[status]}`}
											title={text || undefined}
										/>
									);
								})}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</Modal>
	);
}

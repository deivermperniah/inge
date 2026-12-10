import { useEffect, useId, useRef } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Delete02Icon } from '@hugeicons/core-free-icons';
import { Button } from '@/components/ui/button';

interface Props {
	open: boolean;
	message: string;
	onCancel: () => void;
	onConfirm: () => void;
}

export default function ConfirmDialog({ open, message, onCancel, onConfirm }: Props) {
	const ref = useRef<HTMLDialogElement>(null);
	const id = useId();
	const shown = useRef(message);
	if (open) shown.current = message;

	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}, [open]);

	return (
		<dialog ref={ref} role="alertdialog" aria-labelledby={id} onClose={(e) => e.target === e.currentTarget && onCancel()} className="max-w-[420px] rounded-3xl bg-card">
			<div className="flex flex-col gap-5 p-6">
				<div className="flex items-start gap-3.5">
					<span className="grid size-11 shrink-0 place-content-center rounded-[14px] bg-danger/15 text-danger">
						<HugeiconsIcon icon={Delete02Icon} size={20} strokeWidth={1.8} />
					</span>
					<p id={id} className="pt-0.5 text-base font-medium">
						{shown.current}
					</p>
				</div>
				<div className="flex justify-end gap-2">
					<Button variant="outline" onClick={onCancel} className="h-11 bg-card px-4 text-[15px] font-semibold hover:bg-muted">
						Cancelar
					</Button>
					<Button
						onClick={onConfirm}
						className="h-11 bg-destructive px-4 text-[15px] font-semibold text-white hover:bg-destructive hover:brightness-[0.85]"
					>
						Eliminar
					</Button>
				</div>
			</div>
		</dialog>
	);
}

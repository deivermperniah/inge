import { useEffect, useRef, type ReactNode } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon } from '@hugeicons/core-free-icons';

interface Props {
	open: boolean;
	onClose: () => void;
	title?: string;
	size?: 'md' | 'lg' | 'xl' | 'wide';
	headerStart?: ReactNode;
	headerExtra?: ReactNode;
	children: ReactNode;
}

const sizeClass = {
	md: 'max-w-[640px]',
	lg: 'max-w-[760px]',
	xl: 'max-w-[860px]',
	wide: 'max-w-[920px]',
};

export default function Modal({ open, onClose, title, size = 'md', headerStart, headerExtra, children }: Props) {
	const ref = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}, [open]);

	return (
		<dialog ref={ref} className={`${sizeClass[size]} open:flex open:flex-col`} onClose={(e) => e.target === e.currentTarget && onClose()}>
			<div className={`flex shrink-0 items-center pt-5 pr-4 pb-1 ${headerStart ? 'gap-2 pl-5' : 'gap-3 pl-7'}`}>
				{headerStart}
				<h2
					className={`min-w-0 flex-1 font-heading text-2xl/[30px] font-semibold tracking-[-0.02em] ${headerStart ? 'ml-2' : ''}`}
				>
					{title}
				</h2>
				{headerExtra}
				<form method="dialog">
					<button
						className="flex size-11 items-center justify-center rounded-xl text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
						aria-label="Cerrar"
					>
						<HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={2} />
					</button>
				</form>
			</div>

			<div className="min-h-0 flex-1 overflow-y-auto px-7 pt-2 pb-7 max-[641px]:px-[18px]">{children}</div>
		</dialog>
	);
}

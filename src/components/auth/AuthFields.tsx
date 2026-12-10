import { useState, type ComponentProps, type ReactNode } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { AlertCircleIcon, Loading03Icon, ViewIcon, ViewOffSlashIcon } from '@hugeicons/core-free-icons';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export const titleClass = 'font-heading text-4xl/10 font-semibold tracking-[-0.03em] outline-none';
export const linkClass = 'font-semibold text-primary underline-offset-4 hover:underline';
const ctaClass = 'h-12 w-full gap-2 text-[15px] font-semibold hover:bg-primary hover:brightness-110';
const inputClass =
	'h-12 bg-card px-3.5 text-[15px] md:text-[15px] focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-accent aria-invalid:border-danger aria-invalid:ring-0';

export function FieldLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
	return (
		<label htmlFor={htmlFor} className="text-sm/5 font-medium">
			{children} <span className="text-danger" aria-hidden="true">*</span>
		</label>
	);
}

export function EmailField({ id }: { id: string }) {
	return (
		<div className="flex flex-col gap-2">
			<FieldLabel htmlFor={id}>Correo electrónico</FieldLabel>
			<Input id={id} name="email" type="email" autoComplete="email" placeholder="tu@correo.com" required className={inputClass} />
		</div>
	);
}

export function PasswordInput({ id, ...props }: ComponentProps<'input'> & { id: string }) {
	const [visible, setVisible] = useState(false);
	return (
		<div className="relative">
			<Input id={id} type={visible ? 'text' : 'password'} required className={cn(inputClass, 'pr-[52px]')} {...props} />
			<button
				type="button"
				aria-controls={id}
				aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
				aria-pressed={visible}
				onClick={() => setVisible(!visible)}
				className="absolute top-0.5 right-0.5 grid size-11 place-content-center rounded-[10px] text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary"
			>
				<HugeiconsIcon icon={visible ? ViewOffSlashIcon : ViewIcon} size={20} strokeWidth={1.8} />
			</button>
		</div>
	);
}

export function FieldHint({ id, error, children }: { id: string; error: boolean; children: ReactNode }) {
	return (
		<span id={id} className={cn('text-[13px]/[18px]', error ? 'text-danger' : 'text-muted-foreground')}>
			{children}
		</span>
	);
}

export function FormAlert({ tone = 'error', children }: { tone?: 'error' | 'success'; children: ReactNode }) {
	if (tone === 'success') {
		return (
			<p role="status" className="rounded-xl border border-success/30 bg-success/15 px-3.5 py-3 text-sm/5 text-success-ink">
				{children}
			</p>
		);
	}
	return (
		<p role="alert" className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/8 px-3.5 py-3 text-sm/5 text-destructive-ink">
			<HugeiconsIcon icon={AlertCircleIcon} size={18} strokeWidth={2} className="mt-px shrink-0" />
			{children}
		</p>
	);
}

export function SubmitButton({ busy, busyText, children }: { busy: boolean; busyText?: string; children: ReactNode }) {
	return (
		<Button type="submit" disabled={busy} aria-busy={busy || undefined} className={cn(ctaClass, 'disabled:opacity-70')}>
			{busy && <HugeiconsIcon icon={Loading03Icon} size={18} strokeWidth={2} className="animate-spin" />}
			{busy && busyText ? busyText : children}
		</Button>
	);
}

export function DoneView({
	icon,
	title,
	href = '/login',
	action = 'Iniciar sesión',
}: {
	icon: IconSvgElement;
	title: string;
	href?: string;
	action?: string;
}) {
	return (
		<div role="status" className="flex flex-col items-start gap-5">
			<span className="grid size-14 place-content-center rounded-[18px] bg-success/15 text-success">
				<HugeiconsIcon icon={icon} size={26} strokeWidth={1.8} />
			</span>
			<h1 className="font-heading text-[32px]/9 font-semibold tracking-[-0.03em]">{title}</h1>
			<a href={href} className={cn(buttonVariants(), ctaClass)}>
				{action}
			</a>
		</div>
	);
}

export function checkPasswords(form: FormData) {
	const password = String(form.get('password'));
	return {
		password,
		short: password.length < 6,
		mismatch: password !== String(form.get('confirm')),
	};
}

export function NewPasswordFields({ label, short, mismatch }: { label: string; short: boolean; mismatch: boolean }) {
	return (
		<>
			<div className="flex flex-col gap-2">
				<FieldLabel htmlFor="password">{label}</FieldLabel>
				<PasswordInput id="password" name="password" autoComplete="new-password" aria-invalid={short || undefined} aria-describedby="password-help" />
				<FieldHint id="password-help" error={short}>
					Mínimo 6 caracteres.
				</FieldHint>
			</div>
			<div className="flex flex-col gap-2">
				<FieldLabel htmlFor="confirm">Confirmar contraseña</FieldLabel>
				<PasswordInput
					id="confirm"
					name="confirm"
					autoComplete="new-password"
					placeholder="Repite tu contraseña"
					aria-invalid={mismatch || undefined}
					aria-describedby={mismatch ? 'confirm-error' : undefined}
				/>
				{mismatch && (
					<FieldHint id="confirm-error" error>
						Las contraseñas no coinciden.
					</FieldHint>
				)}
			</div>
		</>
	);
}

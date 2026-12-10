import { useEffect, useRef, useState, type FormEvent } from 'react';
import { getUserId } from '@/lib/data';
import { resetPassword, signIn } from '@/lib/auth';
import {
	EmailField,
	FieldLabel,
	FormAlert,
	linkClass,
	PasswordInput,
	SubmitButton,
	titleClass,
} from './AuthFields';

const textButtonClass =
	'inline-flex min-h-11 items-center rounded-lg text-sm font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary';

export default function LoginForm() {
	const [view, setView] = useState<'login' | 'forgot'>('login');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [sent, setSent] = useState(false);
	const title = useRef<HTMLHeadingElement>(null);
	const switched = useRef(false);

	useEffect(() => {
		getUserId().then((id) => {
			if (id) location.replace('/');
		});
	}, []);

	useEffect(() => {
		if (switched.current) title.current?.focus();
	}, [view]);

	function show(next: 'login' | 'forgot') {
		switched.current = true;
		setError(null);
		setSent(false);
		setView(next);
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		setError(null);
		setBusy(true);
		const message = await signIn(String(form.get('email')), String(form.get('password')));
		if (!message) return location.replace('/');
		setError(message);
		setBusy(false);
	}

	async function sendReset(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		setError(null);
		setSent(false);
		setBusy(true);
		const message = await resetPassword(String(form.get('email')));
		setBusy(false);
		if (message) setError(message);
		else setSent(true);
	}

	if (view === 'forgot') {
		return (
			<form onSubmit={sendReset} className="flex flex-col gap-[22px]">
				<h1 ref={title} tabIndex={-1} className={titleClass}>
					Recuperar contraseña
				</h1>
				{sent && <FormAlert tone="success">Revisa tu correo para restablecer tu contraseña.</FormAlert>}
				{error && <FormAlert>{error}</FormAlert>}
				<EmailField id="email-reset" />
				<SubmitButton busy={busy} busyText="Enviando…">
					Enviar enlace
				</SubmitButton>
				<button type="button" onClick={() => show('login')} className={`${textButtonClass} self-center`}>
					Volver a iniciar sesión
				</button>
			</form>
		);
	}

	return (
		<form onSubmit={submit} className="flex flex-col gap-[22px]">
			<h1 ref={title} tabIndex={-1} className={titleClass}>
				Iniciar sesión
			</h1>
			{error && <FormAlert>{error}</FormAlert>}
			<EmailField id="email" />
			<div className="flex flex-col gap-2">
				<div className="-my-3 flex items-center justify-between">
					<FieldLabel htmlFor="password">Contraseña</FieldLabel>
					<button type="button" onClick={() => show('forgot')} className={textButtonClass}>
						¿Olvidaste tu contraseña?
					</button>
				</div>
				<PasswordInput id="password" name="password" autoComplete="current-password" placeholder="••••••••" />
			</div>
			<SubmitButton busy={busy} busyText="Iniciando sesión…">
				Iniciar sesión
			</SubmitButton>
			<p className="text-center text-sm/5 text-muted-foreground">
				¿No tienes cuenta?{' '}
				<a href="/register" className={linkClass}>
					Regístrate
				</a>
			</p>
		</form>
	);
}

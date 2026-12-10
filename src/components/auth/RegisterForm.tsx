import { useEffect, useState, type FormEvent } from 'react';
import { Mail01Icon } from '@hugeicons/core-free-icons';
import { getUserId } from '@/lib/data';
import { signUp } from '@/lib/auth';
import {
	checkPasswords,
	DoneView,
	EmailField,
	FormAlert,
	linkClass,
	NewPasswordFields,
	SubmitButton,
	titleClass,
} from './AuthFields';

export default function RegisterForm() {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [invalid, setInvalid] = useState({ short: false, mismatch: false });
	const [done, setDone] = useState(false);

	useEffect(() => {
		getUserId().then((id) => {
			if (id) location.replace('/');
		});
	}, []);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		const { password, short, mismatch } = checkPasswords(form);
		setInvalid({ short, mismatch });
		setError(null);
		if (short || mismatch) return;
		setBusy(true);
		const result = await signUp(String(form.get('email')), password);
		if (result.session) return location.replace('/');
		setBusy(false);
		if (result.error) setError(result.error);
		else setDone(true);
	}

	if (done) return <DoneView icon={Mail01Icon} title="Revisa tu correo para confirmar tu cuenta." />;

	return (
		<form onSubmit={submit} className="flex flex-col gap-[18px]">
			<h1 className={titleClass}>Crear cuenta</h1>
			{error && <FormAlert>{error}</FormAlert>}
			<EmailField id="email" />
			<NewPasswordFields label="Contraseña" {...invalid} />
			<SubmitButton busy={busy} busyText="Creando cuenta…">
				Crear cuenta
			</SubmitButton>
			<p className="text-center text-sm/5 text-muted-foreground">
				¿Ya tienes cuenta?{' '}
				<a href="/login" className={linkClass}>
					Inicia sesión
				</a>
			</p>
		</form>
	);
}

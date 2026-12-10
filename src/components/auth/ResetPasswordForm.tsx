import { useState, type FormEvent } from 'react';
import { SquareLockCheck01Icon } from '@hugeicons/core-free-icons';
import { updatePassword } from '@/lib/auth';
import { checkPasswords, DoneView, FormAlert, NewPasswordFields, SubmitButton, titleClass } from './AuthFields';

export default function ResetPasswordForm() {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [invalid, setInvalid] = useState({ short: false, mismatch: false });
	const [done, setDone] = useState(false);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const { password, short, mismatch } = checkPasswords(new FormData(event.currentTarget));
		setInvalid({ short, mismatch });
		setError(null);
		if (short || mismatch) return;
		setBusy(true);
		const message = await updatePassword(password);
		setBusy(false);
		if (message) setError(message);
		else setDone(true);
	}

	if (done) return <DoneView icon={SquareLockCheck01Icon} title="Tu contraseña se actualizó." href="/" action="Ir al inicio" />;

	return (
		<form onSubmit={submit} className="flex flex-col gap-[18px]">
			<h1 className={titleClass}>Nueva contraseña</h1>
			{error && <FormAlert>{error}</FormAlert>}
			<NewPasswordFields label="Nueva contraseña" {...invalid} />
			<SubmitButton busy={busy} busyText="Guardando…">
				Guardar contraseña
			</SubmitButton>
		</form>
	);
}

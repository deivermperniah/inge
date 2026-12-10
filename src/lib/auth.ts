import type { AuthError } from '@supabase/supabase-js';
import { clearCachedProfile } from './data';
import { supabase } from './supabase';

const RATE_LIMIT = 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.';
const INVALID_EMAIL = 'Escribe un correo válido.';

const BY_CODE: Record<string, string> = {
	invalid_credentials: 'Correo o contraseña incorrectos.',
	email_not_confirmed: 'Confirma tu correo antes de iniciar sesión.',
	user_already_exists: 'Este correo ya está registrado.',
	over_email_send_rate_limit: RATE_LIMIT,
	over_request_rate_limit: RATE_LIMIT,
	email_address_invalid: INVALID_EMAIL,
	weak_password: 'La contraseña debe tener al menos 6 caracteres.',
	same_password: 'La nueva contraseña debe ser distinta de la anterior.',
};

const BY_MESSAGE: Record<string, string> = {
	'Invalid login credentials': BY_CODE.invalid_credentials,
	'Email not confirmed': BY_CODE.email_not_confirmed,
	'User already registered': BY_CODE.user_already_exists,
	'Unable to validate email address': INVALID_EMAIL,
};

function translate(error: AuthError, fallback = 'Ocurrió un error. Inténtalo de nuevo.') {
	if (error.code && BY_CODE[error.code]) return BY_CODE[error.code];
	if (error.status === 429) return RATE_LIMIT;
	const known = Object.keys(BY_MESSAGE).find((message) => error.message.startsWith(message));
	return known ? BY_MESSAGE[known] : fallback;
}

export async function signIn(email: string, password: string) {
	const { error } = await supabase.auth.signInWithPassword({ email, password });
	return error ? translate(error) : null;
}

export async function signUp(email: string, password: string) {
	const { data, error } = await supabase.auth.signUp({ email, password });
	return { error: error ? translate(error) : null, session: !!data.session };
}

export async function resetPassword(email: string) {
	const { error } = await supabase.auth.resetPasswordForEmail(email, {
		redirectTo: `${location.origin}/reset-password`,
	});
	return error ? translate(error, 'No se pudo enviar el enlace. Inténtalo de nuevo.') : null;
}

export async function updatePassword(password: string) {
	const { error } = await supabase.auth.updateUser({ password });
	return error ? translate(error, 'No se pudo actualizar la contraseña.') : null;
}

export async function signOut() {
	clearCachedProfile();
	await supabase.auth.signOut();
}

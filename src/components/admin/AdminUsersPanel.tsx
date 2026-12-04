import { useEffect, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { InformationCircleIcon, Loading03Icon, UserIcon } from '@hugeicons/core-free-icons';
import { Badge } from '@/components/ui/badge';
import Switch from '@/components/Switch';
import { fetchUsers, setUserRole, type UserProfile } from '@/lib/data';

interface Props {
	currentUserId: string | null;
}

export default function AdminUsersPanel({ currentUserId }: Props) {
	const [users, setUsers] = useState<UserProfile[] | null>(null);
	const [pending, setPending] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		fetchUsers().then(setUsers, () => setError('No se pudieron cargar los usuarios.'));
	}, []);

	async function toggle(user: UserProfile) {
		const role = user.role === 'admin' ? 'user' : 'admin';
		setPending(user.id);
		setError(null);
		try {
			await setUserRole(user.id, role);
			setUsers((prev) => (prev ?? []).map((u) => (u.id === user.id ? { ...u, role } : u)));
		} catch {
			setError('No se pudo guardar el cambio.');
		} finally {
			setPending(null);
		}
	}

	return (
		<>
			<p className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
				<HugeiconsIcon icon={InformationCircleIcon} size={14} strokeWidth={1.8} />
				Los administradores gestionan trayectos, asignaturas, tareas y usuarios.
			</p>

			{users === null ? (
				!error && (
					<p className="flex justify-center py-10 text-muted-foreground">
						<HugeiconsIcon icon={Loading03Icon} size={16} strokeWidth={1.8} className="animate-spin" />
					</p>
				)
			) : (
				<ul className="divide-y overflow-hidden rounded-lg border bg-card">
					{users.map((user) => (
						<li key={user.id} className="flex items-center gap-3 px-4 py-3">
							<span className="shrink-0 text-muted-foreground">
								<HugeiconsIcon icon={UserIcon} size={16} strokeWidth={1.8} />
							</span>
							<span className="min-w-0 flex-1 truncate text-sm font-medium">
								{user.email ?? 'Sin correo'}
							</span>
							{user.id === currentUserId && <Badge variant="secondary">Tú</Badge>}
							<span className="w-12 text-right text-xs text-muted-foreground">
								{user.role === 'admin' ? 'Admin' : 'Usuario'}
							</span>
							<Switch
								checked={user.role === 'admin'}
								label={`Administrador: ${user.email ?? user.id}`}
								disabled={pending !== null || user.id === currentUserId}
								onClick={() => toggle(user)}
							/>
						</li>
					))}
				</ul>
			)}

			{error && <p className="mt-3 text-xs text-destructive">{error}</p>}
		</>
	);
}

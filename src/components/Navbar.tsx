import type { AuthUser } from '../types/auth.types';

interface NavbarProps {
  user: AuthUser;
  onLogout: () => Promise<void>;
}

export function Navbar({ user, onLogout }: NavbarProps) {
  const displayIdentity = user.displayName || user.email || 'Usuario';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <span className="brand-dot" aria-hidden="true" />
          <span className="brand-title">TaskFlow</span>
          <span className="brand-badge">PI 4</span>
        </div>

        <div className="navbar-user">
          <span className="user-label" title={user.email ?? undefined}>
            {displayIdentity}
          </span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => void onLogout()}>
            Cerrar sesión
          </button>
        </div>
      </div>
    </header>
  );
}

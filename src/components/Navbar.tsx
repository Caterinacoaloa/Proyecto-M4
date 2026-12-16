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
          <span className="brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M8 5.5h8M8 3.75h5.5a1 1 0 0 1 1 1v1.5h2.25a1.75 1.75 0 0 1 1.75 1.75v11.25A1.75 1.75 0 0 1 16.75 21h-9.5A1.75 1.75 0 0 1 5.5 19.25V8a1.75 1.75 0 0 1 1.75-1.75H9v-1.5a1 1 0 0 1 1-1Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="m8 11 1.25 1.25L11.5 10m-3.5 5.5h8m-8 2.75h5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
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

import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { isFirebaseConfigured } from '../services/firebase';
import { validateEmail, validatePassword } from '../utils/validators';

interface RegisterErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export function RegisterPage() {
  const { register, loginGoogle, authActionLoading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({});

  useEffect(() => {
    clearError();
  }, [clearError]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    const confirmError =
      confirmPassword !== password ? 'Las contraseñas no coinciden.' : null;

    if (emailError || passwordError || confirmError) {
      setFieldErrors({
        email: emailError ?? undefined,
        password: passwordError ?? undefined,
        confirmPassword: confirmError ?? undefined,
      });
      return;
    }

    setFieldErrors({});
    const ok = await register({ email, password }, displayName);
    if (ok) {
      navigate('/tasks', { replace: true });
    }
  }

  async function handleGoogleRegister() {
    const ok = await loginGoogle();
    if (ok) {
      navigate('/tasks', { replace: true });
    }
  }

  return (
    <main className="auth-layout">
      <section className="card auth-card">
        <div className="auth-header">
          <h1>Crear cuenta</h1>
          <p className="muted-text">Registrate para organizar tus tareas de forma segura</p>
        </div>

        {!isFirebaseConfigured() && (
          <div className="alert alert-warning" role="status">
            Configurá las variables <code>VITE_FIREBASE_*</code> en tu archivo <code>.env</code>{' '}
            para habilitar el registro.
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="auth-form">
          <div className="form-group">
            <label htmlFor="register-name">Nombre (opcional)</label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              placeholder="Tu nombre"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              disabled={authActionLoading}
              maxLength={60}
            />
          </div>

          <div className="form-group">
            <label htmlFor="register-email">Correo electrónico</label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }}
              disabled={authActionLoading}
            />
            {fieldErrors.email && (
              <p className="field-error" role="alert">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="register-password">Contraseña</label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              disabled={authActionLoading}
            />
            {fieldErrors.password && (
              <p className="field-error" role="alert">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="register-confirm-password">Repetir contraseña</label>
            <input
              id="register-confirm-password"
              type="password"
              autoComplete="new-password"
              placeholder="Confirmá tu contraseña"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                }
              }}
              disabled={authActionLoading}
            />
            {fieldErrors.confirmPassword && (
              <p className="field-error" role="alert">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={authActionLoading}>
            {authActionLoading ? 'Creando cuenta...' : 'Registrarme'}
          </button>
        </form>

        <div className="divider">
          <span>o</span>
        </div>

        <button
          type="button"
          className="btn btn-google btn-full"
          onClick={() => void handleGoogleRegister()}
          disabled={authActionLoading}
        >
          Registrarme con Google
        </button>

        <p className="auth-footer">
          ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
        </p>
      </section>
    </main>
  );
}

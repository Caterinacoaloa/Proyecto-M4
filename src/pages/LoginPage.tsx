import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { isFirebaseConfigured } from '../services/firebase';
import { validateEmail, validatePassword } from '../utils/validators';

export function LoginPage() {
  const { login, loginGoogle, authActionLoading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  useEffect(() => {
    clearError();
  }, [clearError]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    if (emailError || passwordError) {
      setFieldErrors({
        email: emailError ?? undefined,
        password: passwordError ?? undefined,
      });
      return;
    }

    setFieldErrors({});
    const ok = await login({ email, password });
    if (ok) {
      navigate('/tasks', { replace: true });
    }
  }

  async function handleGoogleLogin() {
    const ok = await loginGoogle();
    if (ok) {
      navigate('/tasks', { replace: true });
    }
  }

  return (
    <main className="auth-layout">
      <section className="card auth-card">
        <div className="auth-header">
          <h1>Iniciar sesión</h1>
          <p className="muted-text">Accedé a tus tareas sincronizadas en la nube</p>
        </div>

        {!isFirebaseConfigured() && (
          <div className="alert alert-warning" role="status">
            Configurá las variables <code>VITE_FIREBASE_*</code> en tu archivo <code>.env</code>{' '}
            para habilitar la autenticación.
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="auth-form">
          <div className="form-group">
            <label htmlFor="login-email">Correo electrónico</label>
            <input
              id="login-email"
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
            <label htmlFor="login-password">Contraseña</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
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

          <button type="submit" className="btn btn-primary btn-full" disabled={authActionLoading}>
            {authActionLoading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>

        <div className="divider">
          <span>o</span>
        </div>

        <button
          type="button"
          className="btn btn-google btn-full"
          onClick={() => void handleGoogleLogin()}
          disabled={authActionLoading}
        >
          Continuar con Google
        </button>

        <p className="auth-footer">
          ¿Todavía no tenés cuenta? <Link to="/register">Registrate acá</Link>
        </p>
      </section>
    </main>
  );
}

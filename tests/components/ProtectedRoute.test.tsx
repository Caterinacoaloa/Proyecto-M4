import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthContextValue } from '../../src/features/auth/authContextState';
import { useAuth } from '../../src/hooks/useAuth';
import { ProtectedRoute } from '../../src/routes/ProtectedRoute';

vi.mock('../../src/hooks/useAuth', () => ({
  useAuth: vi.fn(),
}));

function mockAuthState(overrides: Partial<AuthContextValue>) {
  vi.mocked(useAuth).mockReturnValue({
    user: null,
    loading: false,
    authActionLoading: false,
    error: null,
    clearError: vi.fn(),
    register: vi.fn(),
    login: vi.fn(),
    loginGoogle: vi.fn(),
    logoutUser: vi.fn(),
    ...overrides,
  });
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('muestra estado de verificación mientras se resuelve la sesión', () => {
    mockAuthState({ loading: true, user: null });

    render(
      <MemoryRouter initialEntries={['/tasks']}>
        <Routes>
          <Route
            path="/tasks"
            element={
              <ProtectedRoute>
                <div>Contenido privado</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Pantalla Login</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('status')).toHaveTextContent(/verificando sesión/i);
    expect(screen.queryByText('Pantalla Login')).not.toBeInTheDocument();
  });

  it('redirige a /login si el usuario no está autenticado', () => {
    mockAuthState({ loading: false, user: null });

    render(
      <MemoryRouter initialEntries={['/tasks']}>
        <Routes>
          <Route
            path="/tasks"
            element={
              <ProtectedRoute>
                <div>Contenido privado</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Pantalla Login</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Pantalla Login')).toBeInTheDocument();
    expect(screen.queryByText('Contenido privado')).not.toBeInTheDocument();
  });

  it('muestra la vista privada cuando el usuario está autenticado', () => {
    mockAuthState({
      loading: false,
      user: { uid: 'u1', email: 'test@correo.com', displayName: 'Tester' },
    });

    render(
      <MemoryRouter initialEntries={['/tasks']}>
        <Routes>
          <Route
            path="/tasks"
            element={
              <ProtectedRoute>
                <div>Contenido privado</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Pantalla Login</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Contenido privado')).toBeInTheDocument();
  });
});

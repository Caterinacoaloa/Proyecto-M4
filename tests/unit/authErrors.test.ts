import { describe, expect, it } from 'vitest';
import { getAuthErrorMessage } from '../../src/utils/authErrors';

describe('getAuthErrorMessage', () => {
  it('traduce códigos conocidos de Firebase Auth a mensajes claros', () => {
    expect(getAuthErrorMessage({ code: 'auth/invalid-credential' })).toBe(
      'Correo o contraseña incorrectos.',
    );
    expect(getAuthErrorMessage({ code: 'auth/email-already-in-use' })).toBe(
      'Ya existe una cuenta registrada con ese correo.',
    );
    expect(getAuthErrorMessage({ code: 'auth/weak-password' })).toBe(
      'La contraseña debe tener al menos 6 caracteres.',
    );
    expect(getAuthErrorMessage({ code: 'auth/unauthorized-domain' })).toContain(
      'dominio de Vercel',
    );
    expect(getAuthErrorMessage({ code: 'auth/operation-not-allowed' })).toContain(
      'proveedor de Google',
    );
  });

  it('devuelve un mensaje genérico amigable ante errores desconocidos', () => {
    expect(getAuthErrorMessage({ code: 'auth/unknown-code', message: 'Firebase: internal' })).toBe(
      'Ocurrió un error inesperado al autenticar. Intentá nuevamente.',
    );
    expect(getAuthErrorMessage(null)).toBe(
      'Ocurrió un error inesperado al autenticar. Intentá nuevamente.',
    );
  });
});

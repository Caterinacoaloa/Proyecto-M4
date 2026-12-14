const FIREBASE_AUTH_ERROR_MAP: Record<string, string> = {
  'auth/invalid-email': 'El formato del correo electrónico no es válido.',
  'auth/user-disabled': 'Esta cuenta ha sido deshabilitada.',
  'auth/user-not-found': 'No existe una cuenta registrada con ese correo.',
  'auth/wrong-password': 'La contraseña ingresada es incorrecta.',
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/email-already-in-use': 'Ya existe una cuenta registrada con ese correo.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/too-many-requests': 'Demasiados intentos fallidos. Esperá unos minutos antes de reintentar.',
  'auth/network-request-failed': 'Error de red. Verificá tu conexión a internet.',
  'auth/popup-closed-by-user': 'Cerraste la ventana de inicio de sesión con Google antes de completar el proceso.',
  'auth/cancelled-popup-request': 'Se canceló la solicitud de inicio de sesión con Google.',
  'auth/popup-blocked': 'El navegador bloqueó la ventana emergente de Google. Habilitá los popups e intentá de nuevo.',
  'auth/unauthorized-domain':
    'El dominio de Vercel no está autorizado en Firebase Authentication. Agregalo en Dominios autorizados.',
  'auth/operation-not-allowed':
    'El proveedor de Google no está habilitado en Firebase Authentication.',
};

interface FirebaseLikeError {
  code?: string;
  message?: string;
}

/**
 * Traduce códigos de error internos de Firebase Auth a mensajes claros para el usuario.
 */
export function getAuthErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null) {
    const { code, message } = error as FirebaseLikeError;
    if (code && code in FIREBASE_AUTH_ERROR_MAP) {
      return FIREBASE_AUTH_ERROR_MAP[code];
    }
    if (message && !message.startsWith('Firebase:')) {
      return message;
    }
  }

  return 'Ocurrió un error inesperado al autenticar. Intentá nuevamente.';
}

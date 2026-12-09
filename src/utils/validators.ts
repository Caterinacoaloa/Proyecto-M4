export interface TaskFormErrors {
  title?: string;
  description?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'El correo electrónico es obligatorio.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Ingresá un correo electrónico válido.';
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) {
    return 'La contraseña es obligatoria.';
  }
  if (password.length < 6) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  return null;
}

export function validateTaskInput(title: string, description: string): TaskFormErrors {
  const errors: TaskFormErrors = {};
  const trimmedTitle = title.trim();
  const trimmedDescription = description.trim();

  if (!trimmedTitle) {
    errors.title = 'El título de la tarea es obligatorio.';
  } else if (trimmedTitle.length > 120) {
    errors.title = 'El título no puede superar los 120 caracteres.';
  }

  if (trimmedDescription.length > 1000) {
    errors.description = 'La descripción no puede superar los 1000 caracteres.';
  }

  return errors;
}

export function hasTaskErrors(errors: TaskFormErrors): boolean {
  return Boolean(errors.title || errors.description);
}

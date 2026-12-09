import { describe, expect, it } from 'vitest';
import {
  hasTaskErrors,
  validateEmail,
  validatePassword,
  validateTaskInput,
} from '../../src/utils/validators';

describe('validators', () => {
  describe('validateEmail', () => {
    it('retorna error si el correo está vacío', () => {
      expect(validateEmail('   ')).toBe('El correo electrónico es obligatorio.');
    });

    it('retorna error si el formato del correo es inválido', () => {
      expect(validateEmail('correo-invalido')).toBe('Ingresá un correo electrónico válido.');
    });

    it('retorna null para un correo válido', () => {
      expect(validateEmail('estudiante@ejemplo.com')).toBeNull();
    });
  });

  describe('validatePassword', () => {
    it('retorna error si la contraseña tiene menos de 6 caracteres', () => {
      expect(validatePassword('12345')).toBe('La contraseña debe tener al menos 6 caracteres.');
    });

    it('retorna null si la contraseña cumple el mínimo', () => {
      expect(validatePassword('secreto123')).toBeNull();
    });
  });

  describe('validateTaskInput', () => {
    it('exige título obligatorio y rechaza títulos mayores a 120 caracteres', () => {
      const emptyErrors = validateTaskInput('   ', 'Detalle');
      expect(emptyErrors.title).toBe('El título de la tarea es obligatorio.');
      expect(hasTaskErrors(emptyErrors)).toBe(true);

      const longErrors = validateTaskInput('a'.repeat(121), '');
      expect(longErrors.title).toBe('El título no puede superar los 120 caracteres.');
      expect(hasTaskErrors(longErrors)).toBe(true);
    });

    it('acepta una tarea válida sin errores', () => {
      const errors = validateTaskInput('Estudiar Testing', 'Repasar Vitest y RTL');
      expect(hasTaskErrors(errors)).toBe(false);
    });
  });
});

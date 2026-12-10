import { describe, it, expect } from 'vitest';
import { validators, validateForm } from './validators';

describe('validators', () => {
  it('validates required fields', () => {
    expect(validators.required('')).toBe('This field is required');
    expect(validators.required('   ')).toBe('This field is required');
    expect(validators.required('Fitmate')).toBe('');
  });

  it('validates email format', () => {
    expect(validators.email('')).toBe('Email is required');
    expect(validators.email('invalid-email')).toBe('Please enter a valid email');
    expect(validators.email('user@example.com')).toBe('');
  });

  it('validates password length', () => {
    expect(validators.password('')).toBe('Password is required');
    expect(validators.password('12345')).toBe('Password must be at least 6 characters');
    expect(validators.password('secret123')).toBe('');
  });

  it('validates confirmPassword matching', () => {
    expect(validators.confirmPassword('', 'secret123')).toBe('Please confirm your password');
    expect(validators.confirmPassword('different', 'secret123')).toBe('Passwords do not match');
    expect(validators.confirmPassword('secret123', 'secret123')).toBe('');
  });

  it('validates number bounds', () => {
    expect(validators.number('abc', { label: 'Weight' })).toBe('Weight must be a number');
    expect(validators.number('10', { min: 20, label: 'Weight' })).toBe('Weight must be at least 20');
    expect(validators.number('400', { max: 300, label: 'Weight' })).toBe('Weight must be at most 300');
    expect(validators.number('70', { min: 20, max: 300, label: 'Weight' })).toBe('');
  });
});

describe('validateForm', () => {
  it('returns errors and isValid=false when rules fail', () => {
    const result = validateForm(
      { email: 'bad', password: '123' },
      { email: validators.email, password: validators.password }
    );
    expect(result.isValid).toBe(false);
    expect(result.errors.email).toBe('Please enter a valid email');
    expect(result.errors.password).toBe('Password must be at least 6 characters');
  });

  it('returns isValid=true when all rules pass', () => {
    const result = validateForm(
      { email: 'test@fitmate.app', password: 'password123' },
      { email: validators.email, password: validators.password }
    );
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });
});

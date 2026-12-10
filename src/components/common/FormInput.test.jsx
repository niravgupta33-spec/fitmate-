import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import FormInput from './FormInput';

describe('FormInput', () => {
  it('renders label and input with value', () => {
    render(
      <FormInput
        id="email"
        label="Email Address"
        value="alex@fitmate.app"
        onChange={() => {}}
        placeholder="Enter email"
      />
    );

    const input = screen.getByLabelText('Email Address');
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue('alex@fitmate.app');
    expect(input).toHaveAttribute('aria-invalid', 'false');
  });

  it('calls onChange when user types', () => {
    const handleChange = vi.fn();
    render(
      <FormInput
        id="username"
        label="Username"
        value=""
        onChange={handleChange}
      />
    );

    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'Nirav' } });
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it('displays error message and accessibility attributes when error is passed', () => {
    render(
      <FormInput
        id="password"
        label="Password"
        type="password"
        value="123"
        onChange={() => {}}
        error="Password must be at least 6 characters"
      />
    );

    const input = screen.getByLabelText('Password');
    const errorEl = screen.getByRole('alert');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(errorEl).toHaveTextContent('Password must be at least 6 characters');
  });
});

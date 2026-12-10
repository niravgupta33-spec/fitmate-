import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SearchBar from './SearchBar';

describe('SearchBar', () => {
  it('renders search input with placeholder and handles typing', () => {
    const handleChange = vi.fn();
    render(<SearchBar value="" onChange={handleChange} placeholder="Search exercises..." />);

    const input = screen.getByPlaceholderText('Search exercises...');
    fireEvent.change(input, { target: { value: 'Bench Press' } });
    expect(handleChange).toHaveBeenCalledWith('Bench Press');
  });

  it('shows clear button when value is non-empty and clears + focuses input on click', () => {
    const handleChange = vi.fn();
    render(<SearchBar value="Squat" onChange={handleChange} />);

    const clearBtn = screen.getByRole('button', { name: 'Clear search' });
    expect(clearBtn).toBeInTheDocument();

    fireEvent.click(clearBtn);
    expect(handleChange).toHaveBeenCalledWith('');
    expect(screen.getByRole('textbox', { name: 'Search' })).toHaveFocus();
  });
});

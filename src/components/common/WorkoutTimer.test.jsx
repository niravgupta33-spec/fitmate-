import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import WorkoutTimer from './WorkoutTimer';

describe('WorkoutTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts, records a lap, and resets in stopwatch mode', () => {
    render(<WorkoutTimer />);

    expect(screen.getByText('00:00.0')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Start timer' }));

    act(() => {
      vi.advanceTimersByTime(1200);
    });

    expect(screen.getByText('00:01.2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Record lap' }));
    expect(screen.getByText('Lap 1')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset timer' }));
    expect(screen.getByText('00:00.0')).toBeInTheDocument();
    expect(screen.queryByText('Lap 1')).not.toBeInTheDocument();
  });

  it('switches to rest timer mode, selects preset, and counts down to completion', () => {
    render(<WorkoutTimer />);

    fireEvent.click(screen.getByRole('tab', { name: 'Rest Timer' }));
    expect(screen.getByText('01:00')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '30s' }));
    expect(screen.getByText('00:30')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Start timer' }));

    act(() => {
      vi.advanceTimersByTime(30000);
    });

    expect(screen.getByText('00:00')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Rest complete! Ready for your next set.');
  });
});

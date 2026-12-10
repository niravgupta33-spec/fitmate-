import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import SkeletonCard from './SkeletonCard';

describe('SkeletonCard', () => {
  it('renders a single skeleton card by default', () => {
    const { container } = render(<SkeletonCard />);
    expect(container.querySelectorAll('.skeleton-card')).toHaveLength(1);
  });

  it('renders the requested number of skeleton cards', () => {
    const { container } = render(<SkeletonCard count={6} />);
    expect(container.querySelectorAll('.skeleton-card')).toHaveLength(6);
  });
});

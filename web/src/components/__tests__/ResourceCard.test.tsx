import { render, screen } from '@testing-library/react';
import ResourceCard from '../ResourceCard';

const base = { id: 'eq-101', name: 'Arduino Uno R3 Kit', category: 'Microcontrollers', location: 'Embedded Lab, Room 12', description: '' };

describe('ResourceCard', () => {
  test('shows how many units are available', () => {
    render(<ResourceCard resource={{ ...base, totalUnits: 10, availableUnits: 3 }} />);
    expect(screen.getByTestId('availability')).toHaveTextContent('3 of 10 units available');
    expect(screen.getByRole('link', { name: 'Arduino Uno R3 Kit' })).toHaveAttribute('href', '/resources/eq-101');
  });

  test('shows Out of stock when no units are left', () => {
    render(<ResourceCard resource={{ ...base, totalUnits: 1, availableUnits: 0 }} />);
    expect(screen.getByTestId('availability')).toHaveTextContent('Out of stock');
    expect(screen.getByTestId('availability')).toHaveClass('text-red-700');
  });
});

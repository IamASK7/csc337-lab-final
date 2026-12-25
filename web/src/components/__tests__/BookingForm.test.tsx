import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BookingForm from '../BookingForm';

const resources = [{ id: 'eq-104', name: 'Oscilloscope (2 channel)', availableUnits: 3 }];

describe('BookingForm', () => {
  test('shows validation messages for empty input and does not submit', async () => {
    const onSubmit = jest.fn();
    render(<BookingForm resources={resources} onSubmit={onSubmit} />);
    await userEvent.clear(screen.getByLabelText('Quantity'));
    await userEvent.click(screen.getByRole('button', { name: 'Request loan' }));

    expect(screen.getByText('Choose the equipment you want to borrow.')).toBeInTheDocument();
    expect(screen.getByText('Enter how many units you need.')).toBeInTheDocument();
    expect(screen.getByText('Choose a start date.')).toBeInTheDocument();
    expect(screen.getByLabelText('Equipment')).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('shows the API message (409) in an alert next to the form', () => {
    render(<BookingForm resources={resources} onSubmit={jest.fn()} serverError="Not enough units left: only 3 of Oscilloscope (2 channel) available, you asked for 5." />);
    expect(screen.getByRole('alert')).toHaveTextContent('Not enough units left: only 3 of Oscilloscope (2 channel) available');
  });

  test('submits a valid loan request', async () => {
    const onSubmit = jest.fn();
    render(<BookingForm resources={resources} onSubmit={onSubmit} />);
    await userEvent.selectOptions(screen.getByLabelText('Equipment'), 'eq-104');
    await userEvent.type(screen.getByLabelText('Start date'), '2030-01-10');
    await userEvent.type(screen.getByLabelText('Return date'), '2030-01-12');
    await userEvent.click(screen.getByRole('button', { name: 'Request loan' }));
    expect(onSubmit).toHaveBeenCalledWith({ resourceId: 'eq-104', quantity: 1, startDate: '2030-01-10', endDate: '2030-01-12' });
  });
});

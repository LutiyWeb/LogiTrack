import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../../App';
import { loginAsUser } from '../../store/slices/authSlice';
import { createAppStore } from '../../store/store';

describe('Planning', () => {
  it('shows upcoming events, completes a reminder and confirms a tentative load', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    store.dispatch(loginAsUser('dispatcher'));
    render(<App customStore={store} />);

    const navItem = screen.getByRole('button', { name: /Planning/ });
    expect(within(navItem).getByText('2')).toBeInTheDocument();

    await user.click(navItem);
    expect(screen.getByRole('heading', { name: 'Planning' })).toBeInTheDocument();
    expect(screen.getByText(/Follow up with Blue Ridge Logistics/)).toBeInTheDocument();
    expect(screen.getByText(/Northbound Logistics Group: Newark, NJ → Columbus, OH — unconfirmed/)).toBeInTheDocument();

    // Mark reminder as done.
    const reminder = screen.getByText(/Follow up with Blue Ridge Logistics/).closest('li')!;
    await user.click(within(reminder).getByLabelText('Done'));
    expect(within(screen.getByRole('button', { name: /Planning/ })).getByText('1')).toBeInTheDocument();

    // Broker confirmed tentative load -> moves to inbox as New.
    const tentative = screen.getByText(/Newark, NJ → Columbus, OH — unconfirmed/).closest('li')!;
    await user.click(within(tentative).getByRole('button', { name: 'Broker confirmed' }));
    expect(store.getState().inbox.items.find((item) => item.id === 'plan-newjersey')?.status).toBe('New');
    expect(screen.getByText(/Northbound Logistics Group load confirmed/)).toBeInTheDocument();
  });

  it('adds a tentative load with a reminder', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    store.dispatch(loginAsUser('dispatcher'));
    render(<App customStore={store} />);

    await user.click(screen.getByRole('button', { name: /Planning/ }));
    await user.click(screen.getByRole('button', { name: 'Tentative load' }));
    const form = screen.getByRole('form', { name: 'New tentative load' });
    await user.type(within(form).getByLabelText('Broker / customer'), 'Prairie Route Brokerage');
    await user.type(within(form).getByLabelText('Origin city'), 'Lafayette');
    await user.type(within(form).getByLabelText('Destination city'), 'St. Louis');
    await user.type(within(form).getByLabelText('Estimated date'), '2026-11-20');
    await user.type(within(form).getByLabelText('Remind on'), '2026-11-17');
    await user.type(within(form).getByLabelText('What to follow up on'), 'Check in with Prairie');
    await user.click(within(form).getByRole('button', { name: 'Save' }));

    const added = store.getState().inbox.items.find((item) => item.draft.customer === 'Prairie Route Brokerage');
    expect(added?.status).toBe('Tentative');
    expect(store.getState().planner.reminders.some((item) => item.inboxId === added?.id)).toBe(true);
  });

  it('does not accept a reminder in the past or a tentative load with a bad rate/state', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    store.dispatch(loginAsUser('dispatcher'));
    render(<App customStore={store} />);

    await user.click(screen.getByRole('button', { name: /Planning/ }));
    await user.click(screen.getByRole('button', { name: 'Reminder' }));
    const reminder = screen.getByRole('form', { name: 'New reminder' });
    fireEvent.change(reminder.querySelector('.date-field__native') as HTMLInputElement, { target: { value: '2020-01-01' } });
    await user.type(within(reminder).getByLabelText('What to follow up on'), 'Test');
    expect(within(reminder).getByText('Date cannot be in the past')).toBeInTheDocument();
    expect(within(reminder).getByRole('button', { name: 'Save' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Tentative load' }));
    const form = screen.getByRole('form', { name: 'New tentative load' });
    await user.type(within(form).getByLabelText('Rate, $ (if known)'), '-500');
    await user.type(within(form).getAllByLabelText('State')[0], 'ZZ');
    expect(within(form).getByText('Rate must be greater than $0')).toBeInTheDocument();
    expect(within(form).getByText('Enter a 2-letter US state code, e.g. IN')).toBeInTheDocument();
  });
});

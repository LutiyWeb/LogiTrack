import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../../App';
import { buildDriverRows, seedDrivers } from '../../drivers/drivers';
import { selectEnrichedRuns } from '../../store/selectors/runsSelectors';
import { loginAsUser } from '../../store/slices/authSlice';
import { createAppStore } from '../../store/store';

describe('Drivers', () => {
  it('derives driver statuses from runs, hours and documents', () => {
    const store = createAppStore();
    const rows = buildDriverRows(seedDrivers, selectEnrichedRuns(store.getState()), 0.65, []);
    const status = (name: string) => rows.find((row) => row.driver.name === name)?.status;

    expect(status('Marcus Hill')).toBe('OnRun');
    expect(status('Luis Ortega')).toBe('Resting');
    expect(status('Priya Nair')).toBe('Free');
    expect(status('Jamal Wright')).toBe('DocsExpired');
    expect(rows.find((row) => row.driver.name === 'Priya Nair')?.idleDays).toBe(3);
    // Completed miles only: deadhead to pickup and delivered loads, excluding uncompleted return.
    expect(rows.find((row) => row.driver.name === 'Elena Rostova')?.weekPay).toBe(302);
    expect(rows.find((row) => row.driver.name === 'Marcus Hill')?.weekMiles).toBe(180 + 700);
  });

  it('shows drivers, opens a driver card and marks a payout as paid', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    store.dispatch(loginAsUser('manager'));
    render(<App customStore={store} />);

    await user.click(screen.getByRole('button', { name: 'Drivers' }));
    expect(screen.getByRole('heading', { name: 'Drivers' })).toBeInTheDocument();
    expect(screen.getByText('Medical card: expired')).toBeInTheDocument();
    expect(screen.getByText('Medical card: expires in 13 days')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Priya Nair/ }));
    expect(screen.getByText('(317) 555-0177')).toBeInTheDocument();

    const payouts = screen.getByRole('region', { name: 'Driver settlements' });
    const elena = within(payouts).getByText('Elena Rostova').closest('li')!;
    await user.click(within(elena).getByRole('button', { name: 'Mark as paid' }));
    expect(within(elena).getByText('Paid')).toBeInTheDocument();
    expect(store.getState().drivers.paidThisWeek).toContain('Elena Rostova');
  });

  it('shows driver alerts on the overview', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    store.dispatch(loginAsUser('manager'));
    render(<App customStore={store} />);

    await user.click(screen.getByRole('button', { name: 'Overview' }));
    expect(screen.getByText('Truck 226 · Priya Nair idle for 3 days')).toBeInTheDocument();
    expect(screen.getByText('Dana Brooks — medical card: expires in 13 days')).toBeInTheDocument();
    expect(screen.getByText(/Driver settlements due this week: \$/)).toBeInTheDocument();
  });
});

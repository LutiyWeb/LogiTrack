import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../../App';
import { loginAsUser } from '../../store/slices/authSlice';
import { createAppStore } from '../../store/store';

describe('Load inbox', () => {
  it('shows the queue, assigns a checked load to a free truck and rejects another', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    store.dispatch(loginAsUser('dispatcher'));
    render(<App customStore={store} />);

    // The menu badge counts the same loads as the "Waiting" tab.
    const navItem = screen.getByRole('button', { name: /Load inbox/ });
    expect(within(navItem).getByText('3')).toBeInTheDocument();

    await user.click(navItem);
    expect(screen.getByRole('heading', { name: 'Load inbox' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Waiting (3)' })).toBeInTheDocument();
    expect(screen.getByText('Northbound Logistics Group')).toBeInTheDocument();
    expect(screen.getByText('Missing: loaded miles')).toBeInTheDocument();

    // Ready manual load -> assign to available truck.
    const card = screen.getByText('Midwest Steel Co.').closest('li')!;
    await user.click(within(card).getByRole('button', { name: 'Review & assign' }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /Create run · Truck 412/ }));

    expect(screen.getByRole('heading', { name: 'Truck 412' })).toBeInTheDocument();
    expect(screen.getAllByText('Midwest Steel Co.').length).toBeGreaterThan(0);
    expect(store.getState().inbox.items.find((item) => item.id === 'inbox-phone')?.status).toBe(
      'Assigned',
    );

    // Reject Northbound email.
    await user.click(screen.getByRole('button', { name: /Load inbox/ }));
    const northbound = screen.getByText('Northbound Logistics Group').closest('li')!;
    await user.click(within(northbound).getByRole('button', { name: 'Reject' }));
    expect(screen.queryByText('Northbound Logistics Group')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Waiting (1)' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Rejected' }));
    expect(screen.getByText('Northbound Logistics Group')).toBeInTheDocument();
  });

  it('hides the queue from drivers', () => {
    const store = createAppStore();
    store.dispatch(loginAsUser('driver'));
    render(<App customStore={store} />);
    expect(screen.queryByRole('button', { name: /Load inbox/ })).not.toBeInTheDocument();
  });
});

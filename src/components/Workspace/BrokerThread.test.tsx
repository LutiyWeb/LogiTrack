import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { loginAsUser } from '../../store/slices/authSlice';
import { openRun } from '../../store/slices/runsSlice';
import { createAppStore } from '../../store/store';

describe('Broker thread', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('sends a template to the broker, shows toasts and receives an auto reply', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const store = createAppStore();
    store.dispatch(loginAsUser('dispatcher'));
    store.dispatch(openRun('214'));
    render(<App customStore={store} />);

    await user.click(screen.getByRole('button', { name: 'Broker' }));
    expect(screen.getByText('To: dispatch@hartfreight.example')).toBeInTheDocument();
    expect(screen.getByText(/approved \$150 detention/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delay' }));
    await user.click(screen.getByRole('button', { name: 'Send to broker' }));
    expect(screen.getByText('Email sent to Hart Freight')).toBeInTheDocument();
    expect(screen.getByText(/driver is running roughly 2 hours behind/)).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(3100);
    });
    expect(screen.getByText('New reply from Hart Freight')).toBeInTheDocument();
    expect(screen.getByText(/confirmed the updated delivery window/)).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Message the broker or pick a template…'), 'Confirmed new ETA 6:00 PM');
    await user.click(screen.getByRole('button', { name: 'Log call' }));
    expect(screen.getByText('Call: Confirmed new ETA 6:00 PM')).toBeInTheDocument();
    const toasts = screen.getByRole('status');
    expect(within(toasts).getByText('Call logged to load thread')).toBeInTheDocument();
  });
});

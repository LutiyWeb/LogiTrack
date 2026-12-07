import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../../App';
import { loginAsUser } from '../../store/slices/authSlice';
import { createAppStore } from '../../store/store';

describe('Support', () => {
  it('sends an urgent problem report with context and shows a toast', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    store.dispatch(loginAsUser('driver'));
    render(<App customStore={store} />);

    await user.click(screen.getByRole('button', { name: 'Support' }));
    const dialog = screen.getByRole('dialog', { name: 'Report an issue' });
    expect(dialog).toHaveTextContent('User: Marcus Hill');
    expect(dialog).toHaveTextContent('Section: Runs');

    // Language switcher is hidden by default in English mode, revealed on heading double-click.
    expect(screen.queryByRole('button', { name: /Language: EN \/ UA/ })).not.toBeInTheDocument();
    await user.dblClick(screen.getByRole('heading', { name: 'Report an issue' }));
    expect(screen.getByRole('button', { name: 'Language: EN / UA' })).toBeInTheDocument();

    await user.type(screen.getByLabelText('What happened'), 'Run will not open');
    await user.click(screen.getByLabelText('Urgent — blocking dispatch'));
    await user.click(screen.getByRole('button', { name: 'Send to support' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText(/marked urgent/)).toBeInTheDocument();

    // Clicking backdrop closes the dialog.
    await user.click(screen.getByRole('button', { name: 'Support' }));
    await user.click(screen.getByRole('dialog', { name: 'Report an issue' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

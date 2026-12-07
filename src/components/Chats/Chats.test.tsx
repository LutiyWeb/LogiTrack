import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../../App';
import { loginAsUser } from '../../store/slices/authSlice';
import { sendChatMessage } from '../../store/slices/chatsSlice';
import { createAppStore } from '../../store/store';

describe('Chats', () => {
  it('shows chats and sends a reply; chat messages stay out of the run log', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    store.dispatch(loginAsUser('dispatcher'));
    render(<App customStore={store} />);

    const navItem = screen.getByRole('button', { name: /Chats/ });
    expect(within(navItem).getByText('3')).toBeInTheDocument();

    await user.click(navItem);
    await user.click(screen.getByRole('button', { name: /Marcus Hill/ }));
    expect(screen.getByText(/at the dock for 2 hours now/)).toBeInTheDocument();
    expect(within(screen.getByRole('button', { name: /Chats/ })).getByText('2')).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Reply will be sent via WhatsApp…'), 'Taking the Marietta backhaul');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByText('Taking the Marietta backhaul')).toBeInTheDocument();

    // Chat messages stay out of the dispatch log, while dispatch notes remain.
    await user.click(screen.getByRole('button', { name: 'Open run · Truck 214' }));
    const feed = screen.getByRole('region', { name: 'Dispatch log' });
    expect(within(feed).queryByText(/at the dock for 2 hours now/)).not.toBeInTheDocument();
    expect(within(feed).queryByText('Taking the Marietta backhaul')).not.toBeInTheDocument();
    expect(within(feed).getByText(/Unloaded at South Park Warehouse/)).toBeInTheDocument();
  });

  it('marks a chat as read when it is opened', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    store.dispatch(loginAsUser('dispatcher'));
    render(<App customStore={store} />);

    await user.click(screen.getByRole('button', { name: /Chats/ }));
    await user.click(screen.getByRole('button', { name: /Marcus Hill/ }));
    expect(store.getState().chats.chats.find((chat) => chat.driver === 'Marcus Hill')?.unread).toBe(0);
    expect(within(screen.getByRole('button', { name: /Chats/ })).getByText('2')).toBeInTheDocument();
  });

  it('opens the chat panel from any page and from a run, and closes it with Esc', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    store.dispatch(loginAsUser('dispatcher'));
    render(<App customStore={store} />);

    // Chat panel launcher with unread count badge.
    const launcher = screen.getByRole('button', { name: 'Chat panel' });
    expect(within(launcher).getByText('3')).toBeInTheDocument();
    await user.click(launcher);
    const panel = screen.getByRole('dialog', { name: 'Chat panel' });
    expect(within(panel).getByRole('list', { name: 'Chat list' })).toBeInTheDocument();

    // Search and Unread filter.
    await user.click(within(panel).getByRole('button', { name: /Unread/ }));
    expect(within(panel).queryByText('Dana Brooks')).not.toBeInTheDocument();
    await user.click(within(panel).getByRole('button', { name: /Unread/ }));
    await user.type(within(panel).getByRole('searchbox'), 'Dana');
    expect(within(panel).getByText('Dana Brooks')).toBeInTheDocument();
    expect(within(panel).queryByText('Marcus Hill')).not.toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Chat panel' })).not.toBeInTheDocument();

    // From a run, opens directly to that driver's thread.
    await user.click(screen.getByRole('button', { name: 'Runs' }));
    await user.click(screen.getByRole('button', { name: /Truck 214/ }));
    await user.click(screen.getByRole('button', { name: 'Driver chat' }));
    expect(within(screen.getByRole('dialog', { name: 'Chat panel' })).getByText(/at the dock for 2 hours now/)).toBeInTheDocument();
  });

  it('shows only the latest messages and loads older ones on request', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    store.dispatch(loginAsUser('dispatcher'));
    for (let i = 0; i < 45; i += 1) {
      store.dispatch(sendChatMessage({ driver: 'Dana Brooks', author: 'Alex Mercer', text: `Message ${i}` }));
    }
    render(<App customStore={store} />);

    await user.click(screen.getByRole('button', { name: /Chats/ }));
    await user.click(screen.getByRole('button', { name: /Dana Brooks/ }));
    expect(screen.getByText('Message 44')).toBeInTheDocument();
    expect(screen.queryByText('Message 0')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Show earlier/ }));
    await user.click(screen.getByRole('button', { name: /Show earlier/ }));
    expect(screen.getByText('Message 0')).toBeInTheDocument();
  });
});

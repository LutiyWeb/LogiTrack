import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../../App';
import { loginAsUser } from '../../store/slices/authSlice';
import { createAppStore } from '../../store/store';

describe('LogiTrack CRM UI flows', () => {
  it('completes the core Truck 214 backhaul scenario via the backhaul form (710 empty mi / $2.27 / Net $1,409 -> 215 empty mi / $3.77 / Net $3,516)', async () => {
    const user = userEvent.setup();
    const testStore = createAppStore();
    testStore.dispatch(loginAsUser('dispatcher'));
    render(<App customStore={testStore} />);

    expect(screen.getByRole('heading', { name: 'Runs' })).toBeInTheDocument();
    expect(screen.getByText('Truck 214')).toBeInTheDocument();
    expect(screen.getAllByText('Empty return').length).toBeGreaterThan(
      0,
    );
    expect(
      screen.getByText(
        /Loaded 700 mi · Empty 710 mi · All-in \$2\.27\/mi/,
      ),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Truck 214/i }));

    expect(
      screen.getByRole('heading', { name: 'Truck 214' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '← Back to runs' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('700 mi').length).toBeGreaterThan(0);
    expect(screen.getAllByText('710 mi').length).toBeGreaterThan(0);
    expect(screen.getAllByText('$3,200').length).toBeGreaterThan(0);
    expect(
      screen.getByText('Net $1,409 · Cost $1,791'),
    ).toBeInTheDocument();
    expect(screen.getByText('$2.27')).toBeInTheDocument();

    const offersBoard = screen.getByRole('region', {
      name: 'Load board',
    });
    const assignButtons = within(offersBoard).getAllByRole('button', {
      name: 'Assign load',
    });
    expect(assignButtons[1]).toBeDisabled();
    expect(assignButtons[1]).toHaveAttribute(
      'title',
      'HOS conflict: 5:00 PM pickup does not allow the required 10-hour rest',
    );

    await user.click(
      within(offersBoard).getAllByRole('button', {
        name: 'Fill form',
      })[0],
    );
    const modal = screen.getByRole('dialog', { name: 'Add load' });
    expect(within(modal).getByLabelText('Truck / driver')).toBeInTheDocument();

    await user.click(
      within(modal).getByRole('button', {
        name: 'Fill preset: Blue Ridge Logistics',
      }),
    );
    await user.click(
      within(modal).getByRole('button', { name: 'Add load' }),
    );

    expect(screen.getByText('1,190 mi')).toBeInTheDocument();
    expect(screen.getAllByText('215 mi').length).toBeGreaterThan(0);
    expect(screen.getByText('$5,300')).toBeInTheDocument();
    expect(
      screen.getByText('Net $3,516 · Cost $1,784'),
    ).toBeInTheDocument();
    expect(screen.getByText('$3.77')).toBeInTheDocument();
    expect(
      screen.getByText(
        /This leg is 9 h\. 3\.5 h left on shift\. Driver finishes remaining hours, then must take a 10-hour rest/,
      ),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Runs' }));
    expect(screen.getByRole('heading', { name: 'Runs' })).toBeInTheDocument();
  });

  it('filters runs by BOL search, adds $150 Detention fee, and navigates to Customers & billing with Create invoice', async () => {
    const user = userEvent.setup();
    const testStore = createAppStore();
    testStore.dispatch(loginAsUser('dispatcher'));
    render(<App customStore={testStore} />);

    const searchInput = screen.getByLabelText('Search runs');
    await user.type(searchInput, '44821');
    expect(screen.getByText('Truck 214')).toBeInTheDocument();
    expect(screen.queryByText('Truck 118')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Truck 214/i }));
    await user.click(screen.getByRole('button', { name: 'More' }));
    await user.click(
      screen.getByRole('menuitem', { name: '+ $150 detention' }),
    );
    expect(screen.getByText('+$150 detention')).toBeInTheDocument();
    expect(
      screen.getByText(/Added \$150 detention to Hart Freight/),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Customers & billing' }),
    );
    expect(
      screen.getByRole('heading', { name: 'Customers & billing' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Hart Freight')).toBeInTheDocument();
    expect(screen.getByText('Bluegrass Retail')).toBeInTheDocument();
    expect(screen.getAllByText('Broker').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Shipper').length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'Send invoice' }));
    expect(
      screen.queryByRole('button', { name: 'Send invoice' }),
    ).not.toBeInTheDocument();
  });

  it('navigates between Overview, Runs, and Account and supports data reset', async () => {
    const user = userEvent.setup();
    const testStore = createAppStore();
    testStore.dispatch(loginAsUser('dispatcher'));
    render(<App customStore={testStore} />);

    await user.click(screen.getByRole('button', { name: 'Overview' }));
    expect(screen.getByRole('heading', { name: 'Overview' })).toBeInTheDocument();
    expect(screen.getByText(/Run margin \$/)).toBeInTheDocument();
    expect(screen.getByText('All-in $/mi')).toBeInTheDocument();

    const alertsSection = screen.getByRole('region', {
      name: 'Dispatch alerts',
    });
    expect(within(alertsSection).getByText(/Start here:/)).toBeInTheDocument();
    expect(
      within(alertsSection).getByText('Truck 214 · Marcus Hill'),
    ).toBeInTheDocument();
    expect(
      within(alertsSection).getByText('Truck 118 · Dana Brooks'),
    ).toBeInTheDocument();

    await user.click(
      within(alertsSection).getAllByRole('button', {
        name: 'Find backhaul',
      })[0],
    );
    expect(
      screen.getByRole('heading', { name: 'Truck 214' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Account' }));
    expect(screen.getByRole('heading', { name: 'Account' })).toBeInTheDocument();
    expect(screen.getByText('LogiTrack Freight LLC')).toBeInTheDocument();

    // Dispatcher cannot reset data: button is manager-only.
    expect(screen.queryByRole('button', { name: 'Reset all data' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Runs' }));
    expect(screen.getByRole('heading', { name: 'Runs' })).toBeInTheDocument();
  });

  it('validates login credentials and supports one-click quick login', async () => {
    const user = userEvent.setup();
    const testStore = createAppStore();
    render(<App customStore={testStore} />);

    expect(
      screen.getByRole('heading', { name: 'LogiTrack' }),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email'), 'alex@logitrack.app');
    await user.type(screen.getByLabelText('Password'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Invalid email or password',
    );

    await user.click(screen.getByRole('button', { name: 'Quick sign in' }));
    expect(screen.getByRole('heading', { name: 'Runs' })).toBeInTheDocument();
  });

  it('enforces RBAC permissions, personal driver run list, POD/invoice workflow, and DispatchLog notes', async () => {
    const user = userEvent.setup();
    const testStore = createAppStore();
    render(<App customStore={testStore} />);

    await user.click(
      screen.getByRole('button', { name: 'Sign in as Marcus Hill' }),
    );
    expect(
      screen.queryByRole('button', { name: 'Overview' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Customers & billing' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('Truck 214')).toBeInTheDocument();
    expect(screen.queryByText('Truck 118')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Truck 214/i }));
    expect(
      screen.queryByRole('button', { name: 'Add from inbox' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByLabelText('Status for Hart Freight'),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Confirm POD' }),
    );
    expect(screen.getByText('POD received')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Send invoice' }),
    ).not.toBeInTheDocument();

    await user.type(
      screen.getByPlaceholderText(
        'Driver call, dock update, or note…',
      ),
      'Signed BOL uploaded from cab',
    );
    await user.click(screen.getByRole('button', { name: 'Post note' }));
    expect(
      screen.getByText('Signed BOL uploaded from cab'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Account' }));
    expect(screen.getByLabelText('Dispatcher name')).toBeDisabled();

    await user.click(
      within(screen.getByLabelText('Account')).getByRole('button', {
        name: 'Sign out',
      }),
    );
    expect(
      screen.getByRole('heading', { name: 'LogiTrack' }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Sign in as Sarah Jenkins' }),
    );
    await user.click(screen.getByRole('button', { name: /Truck 214/i }));
    await user.click(screen.getByRole('button', { name: 'Send invoice' }));
    expect(screen.getByText('Invoiced')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Account' }));
    expect(screen.getByLabelText('Dispatcher name')).not.toBeDisabled();

    // Reset data is manager-only and requires confirmation.
    await user.click(screen.getByRole('button', { name: 'Reset all data' }));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    await user.click(within(screen.getByRole('alertdialog')).getAllByRole('button', { name: 'Cancel' })[1]);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('hides revenue, costs and $/mile from the driver in the open run', async () => {
    const user = userEvent.setup();
    const testStore = createAppStore();
    testStore.dispatch(loginAsUser('driver'));
    render(<App customStore={testStore} />);

    const row = screen.queryByRole('button', { name: /Truck 214/i });
    if (row) await user.click(row);
    expect(screen.getByRole('heading', { name: 'Truck 214' })).toBeInTheDocument();
    expect(screen.queryByText('Revenue')).not.toBeInTheDocument();
    expect(screen.queryByText(/Cost/)).not.toBeInTheDocument();
    expect(screen.queryByText('All-in $/mi')).not.toBeInTheDocument();
  });
});

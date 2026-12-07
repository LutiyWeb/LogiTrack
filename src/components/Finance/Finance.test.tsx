import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../../App';
import { selectMonthResult } from '../../store/selectors/financeSelectors';
import { loginAsUser } from '../../store/slices/authSlice';
import { setFixedCost } from '../../store/slices/financeSlice';
import { addLoad } from '../../store/slices/runsSlice';
import { backhaulPreset } from '../../runs/seed';
import { createAppStore } from '../../store/store';

describe('Finance', () => {
  it('counts break-even from fixed and per-mile costs', () => {
    const store = createAppStore();
    const before = selectMonthResult(store.getState());
    expect(before.revenue).toBe(46650);
    expect(before.miles).toBe(15240);
    expect(before.costs).toBe(47100);
    expect(before.milesToBreakeven).toBe(282);

    // Adding backhaul to Truck 214 brings the month into profit.
    store.dispatch(addLoad({ runId: '214', draft: backhaulPreset }));
    expect(selectMonthResult(store.getState()).profit).toBeGreaterThan(0);

    store.dispatch(setFixedCost({ key: 'lease', value: 20000 }));
    expect(selectMonthResult(store.getState()).breakeven).toBeGreaterThan(before.breakeven);
  });

  it('is visible to the manager and hidden from the dispatcher', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    store.dispatch(loginAsUser('manager'));
    const { unmount } = render(<App customStore={store} />);

    await user.click(screen.getByRole('button', { name: 'Finance' }));
    expect(screen.getByText('To break-even: $450 left ≈ 282 mi')).toBeInTheDocument();
    unmount();

    const dispatcherStore = createAppStore();
    dispatcherStore.dispatch(loginAsUser('dispatcher'));
    render(<App customStore={dispatcherStore} />);
    expect(screen.queryByRole('button', { name: 'Finance' })).not.toBeInTheDocument();
  });
});

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { pick, t } from '../../i18n';

export type UserRole = 'manager' | 'dispatcher' | 'driver';

export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  roleTitle: string;
  summary: string;
  assignedRunId?: string;
};

export type RolePermissions = {
  canViewOverview: boolean;
  canManageLoads: boolean;
  canUpdateRunStatus: boolean;
  canUpdateLoadStatus: boolean;
  canEditTargets: boolean;
  /** Раздел «Фінанси»: маржа и расходы компании — только владелец. */
  canViewFinance: boolean;
  /** «Скинути всі дані» стирає данные всей компании — только менеджер. */
  canResetData: boolean;
};

export const users: User[] = [
  {
    id: 'manager',
    name: 'Sarah Jenkins',
    email: 'sarah@logitrack.app',
    password: 'logitrack2026',
    role: 'manager',
    roleTitle: pick('Fleet Manager', 'Менеджер автопарку'),
    summary: pick(
      'Full access: fleet overview, load dispatch, finance, and profitability targets.',
      'Повний доступ: огляд автопарку, призначення вантажів і цілі прибутковості.',
    ),
  },
  {
    id: 'dispatcher',
    name: 'Alex Mercer',
    email: 'alex@logitrack.app',
    password: 'logitrack2026',
    role: 'dispatcher',
    roleTitle: pick('Senior Dispatcher', 'Старший диспетчер'),
    summary: pick(
      'Operations access: overview, runs, load board, and load statuses. Company targets are read-only.',
      'Операційний доступ: огляд, рейси, біржа вантажів і статуси вантажів. Цілі компанії — лише перегляд.',
    ),
  },
  {
    id: 'driver',
    name: 'Marcus Hill',
    email: 'marcus@logitrack.app',
    password: 'logitrack2026',
    role: 'driver',
    roleTitle: pick('Driver · Truck 214', 'Водій · Тягач 214'),
    summary: pick(
      'Driver access: view assigned runs and update load delivery status only.',
      'Доступ водія: лише перегляд своїх рейсів і зміна статусу доставки вантажу.',
    ),
    assignedRunId: '214',
  },
];

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  manager: {
    canViewOverview: true,
    canManageLoads: true,
    canUpdateRunStatus: true,
    canUpdateLoadStatus: true,
    canEditTargets: true,
    canViewFinance: true,
    canResetData: true,
  },
  dispatcher: {
    canViewOverview: true,
    canManageLoads: true,
    canUpdateRunStatus: true,
    canUpdateLoadStatus: true,
    canEditTargets: false,
    canViewFinance: false,
    canResetData: false,
  },
  driver: {
    canViewOverview: false,
    canManageLoads: false,
    canUpdateRunStatus: false,
    canUpdateLoadStatus: true,
    canEditTargets: false,
    canViewFinance: false,
    canResetData: false,
  },
};

export type AuthState = {
  currentUser: User | null;
  loginError: string | null;
};

export function createInitialAuthState(
  defaultUser: User | null = null,
): AuthState {
  return {
    currentUser: defaultUser,
    loginError: null,
  };
}

const authSlice = createSlice({
  name: 'auth',
  initialState: createInitialAuthState(),
  reducers: {
    loginWithCredentials(
      state,
      action: PayloadAction<{ email: string; password: string }>,
    ) {
      const normalizedEmail = action.payload.email.trim().toLowerCase();
      const matched = users.find(
        (user) =>
          user.email.toLowerCase() === normalizedEmail &&
          user.password === action.payload.password,
      );

      if (!matched) {
        state.loginError = t.login.invalid;
        return;
      }

      state.currentUser = matched;
      state.loginError = null;
    },
    loginAsUser(state, action: PayloadAction<string>) {
      const matched = users.find((user) => user.id === action.payload);
      if (matched) {
        state.currentUser = matched;
        state.loginError = null;
      }
    },
    logout(state) {
      state.currentUser = null;
      state.loginError = null;
    },
  },
});

export const { loginWithCredentials, loginAsUser, logout } =
  authSlice.actions;

export const selectCurrentUser = (state: { auth: AuthState }) =>
  state.auth.currentUser;

export const selectPermissions = (state: {
  auth: AuthState;
}): RolePermissions =>
  state.auth.currentUser
    ? ROLE_PERMISSIONS[state.auth.currentUser.role]
    : ROLE_PERMISSIONS.driver;

export default authSlice.reducer;

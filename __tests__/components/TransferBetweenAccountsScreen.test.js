import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';

const press = (el) => act(async () => { fireEvent.press(el); });
const type = (el, text) => act(async () => { fireEvent.changeText(el, text); });
import { NavigationContainer } from '@react-navigation/native';
import { ThemeProvider } from '../../src/theme';
import { LanguageProvider } from '../../src/i18n';

let mockAccounts = [];
// Accounts normally load after login, so mock them here
jest.mock('../../src/state/AppState', () => ({
  AppStateProvider: ({ children }) => children,
  useAppState: () => ({ linkedAccounts: mockAccounts }),
}));
jest.mock('../../src/services/api/auth', () => ({ logout: jest.fn() }));
jest.mock('../../src/services/api/accounts', () => ({
  getAccounts: jest.fn(() => Promise.resolve({ accounts: mockAccounts })),
}));
jest.mock('../../src/services/api/ipas', () => ({ getIPAs: jest.fn().mockResolvedValue([]) }));
jest.mock('../../src/services/api/notifications', () => ({ getNotifications: jest.fn().mockResolvedValue([]) }));
jest.mock('../../src/services/api/devices', () => ({ getDevices: jest.fn().mockResolvedValue([]) }));
jest.mock('../../src/services/api/me', () => ({}));

import TransferBetweenAccountsScreen from '../../src/screens/transfer/TransferBetweenAccountsScreen';

const navigation = { navigate: jest.fn() };

async function renderScreen() {
  await render(
    <NavigationContainer>
      <ThemeProvider>
        <LanguageProvider>
          <TransferBetweenAccountsScreen navigation={navigation} route={{ params: {} }} />
        </LanguageProvider>
      </ThemeProvider>
    </NavigationContainer>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  mockAccounts = [
    { id: 'cib', name: 'CIB Current', number: '•••• 4821', balance: 1000, logo: 'CIB' },
    { id: 'bm', name: 'BM Savings', number: '•••• 7703', balance: 50, logo: 'BM' },
  ];
});

describe('TransferBetweenAccountsScreen', () => {
  test('asks for a second account when the user has only one', async () => {
    mockAccounts = mockAccounts.slice(0, 1);
    await renderScreen();
    await waitFor(() => expect(screen.getByText(/at least two linked bank accounts/i)).toBeTruthy());
  });

  test('sends a no-fee own transfer to review with both accounts', async () => {
    await renderScreen();
    await waitFor(() => expect(screen.getByText('BM Savings')).toBeTruthy());
    await type(screen.getByPlaceholderText('0.00'), '200');
    await press(screen.getByTestId('own-continue'));
    expect(navigation.navigate).toHaveBeenCalledWith('ReviewPayment', expect.objectContaining({
      kind: 'transfer', amount: 200, fee: 0, accountId: 'cib', toOwnAccountId: 'bm',
    }));
  });

  test('blocks an amount above the source balance', async () => {
    await renderScreen();
    await waitFor(() => expect(screen.getByText('BM Savings')).toBeTruthy());
    await type(screen.getByPlaceholderText('0.00'), '5000');
    expect(screen.getByText(/insufficient balance/i)).toBeTruthy();
    await press(screen.getByTestId('own-continue'));
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  test('swap button switches from and to', async () => {
    await renderScreen();
    await waitFor(() => expect(screen.getByText('BM Savings')).toBeTruthy());
    await press(screen.getByLabelText('Swap accounts'));
    await type(screen.getByPlaceholderText('0.00'), '20');
    await press(screen.getByTestId('own-continue'));
    expect(navigation.navigate).toHaveBeenCalledWith('ReviewPayment', expect.objectContaining({ accountId: 'bm', toOwnAccountId: 'cib' }));
  });
});

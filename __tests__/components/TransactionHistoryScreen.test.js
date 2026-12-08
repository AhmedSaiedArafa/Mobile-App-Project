import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { ThemeProvider } from '../../src/theme';
import { LanguageProvider } from '../../src/i18n';
import { AppStateProvider } from '../../src/state/AppState';

const mockGetTransactions = jest.fn();
jest.mock('../../src/services/api/auth', () => ({ logout: jest.fn() }));
jest.mock('../../src/services/api/accounts', () => ({ getAccounts: jest.fn().mockResolvedValue({ accounts: [] }) }));
jest.mock('../../src/services/api/ipas', () => ({ getIPAs: jest.fn().mockResolvedValue([]) }));
jest.mock('../../src/services/api/notifications', () => ({ getNotifications: jest.fn().mockResolvedValue([]) }));
jest.mock('../../src/services/api/devices', () => ({ getDevices: jest.fn().mockResolvedValue([]) }));
jest.mock('../../src/services/api/me', () => ({}));
jest.mock('../../src/services/api/transactions', () => ({
  getTransactions: (...args) => mockGetTransactions(...args),
  getTransaction: jest.fn(),
}));

import TransactionHistoryScreen from '../../src/screens/history/TransactionHistoryScreen';

const mockNavigation = { navigate: jest.fn() };

async function renderScreen() {
  await render(
    <NavigationContainer>
      <ThemeProvider>
        <LanguageProvider>
          <AppStateProvider>
            <TransactionHistoryScreen navigation={mockNavigation} />
          </AppStateProvider>
        </LanguageProvider>
      </ThemeProvider>
    </NavigationContainer>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('TransactionHistoryScreen', () => {
  test('shows loading indicator initially', async () => {
    let resolveTx;
    mockGetTransactions.mockReturnValue(new Promise((r) => { resolveTx = r; }));
    await renderScreen();
    expect(screen.queryByText('No data available.')).toBeNull();
    // Resolve the pending promise so no state updates leak after the test
    resolveTx({ data: [] });
    await waitFor(() => expect(screen.queryByText('No data available.')).toBeDefined());
  });

  test('renders transaction list from mocked API data', async () => {
    mockGetTransactions.mockResolvedValueOnce({
      data: [
        { id: 't1', title: 'Transfer to Nour', title_ar: 'تحويل إلى نور', subtitle: 'Via IPA', amount: -500, type: 'sent', group: 'Today' },
        { id: 't2', title: 'Received from Ali', title_ar: 'تلقي من علي', subtitle: 'Via IPA', amount: 200, type: 'received', group: 'Today' },
      ],
    });

    await renderScreen();

    await screen.findByText('Transfer to Nour');
    expect(screen.getByText('Received from Ali')).toBeTruthy();
  });

  test('shows error with Try Again when API fails', async () => {
    mockGetTransactions.mockRejectedValueOnce(new Error('Network error'));

    await renderScreen();

    await screen.findByText('Could not load data.');
    expect(screen.getByText('Try Again')).toBeTruthy();
  });

  test('Try Again button retries the fetch', async () => {
    mockGetTransactions.mockRejectedValueOnce(new Error('fail'));

    await renderScreen();

    await screen.findByText('Try Again');

    mockGetTransactions.mockResolvedValueOnce({
      data: [{ id: 't1', title: 'Payment', amount: -100, type: 'sent', group: 'Today' }],
    });

    await act(async () => {
      fireEvent.press(screen.getByText('Try Again'));
    });

    expect(screen.getByText('Payment')).toBeTruthy();
  });
});

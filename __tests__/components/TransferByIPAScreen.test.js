import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { ThemeProvider } from '../../src/theme';
import { LanguageProvider } from '../../src/i18n';
import { AppStateProvider } from '../../src/state/AppState';

const mockResolveAddress = jest.fn();
jest.mock('../../src/services/api/auth', () => ({ logout: jest.fn() }));
jest.mock('../../src/services/api/accounts', () => ({
  getAccounts: jest.fn().mockResolvedValue({
    accounts: [{ id: 'a1', bank_name: 'CIB', account_number: '1234567890', balance: 5000, bank_short: 'CIB', currency: 'EGP', status: 'Active' }],
  }),
}));
jest.mock('../../src/services/api/ipas', () => ({
  getIPAs: jest.fn().mockResolvedValue([]),
  resolveAddress: (...args) => mockResolveAddress(...args),
}));
jest.mock('../../src/services/api/notifications', () => ({ getNotifications: jest.fn().mockResolvedValue([]) }));
jest.mock('../../src/services/api/devices', () => ({ getDevices: jest.fn().mockResolvedValue([]) }));
jest.mock('../../src/services/api/me', () => ({}));

import TransferByIPAScreen from '../../src/screens/transfer/TransferByIPAScreen';

const mockNavigation = { navigate: jest.fn() };
const mockRoute = { params: {} };

async function renderScreen() {
  await render(
    <NavigationContainer>
      <ThemeProvider>
        <LanguageProvider>
          <AppStateProvider>
            <TransferByIPAScreen navigation={mockNavigation} route={mockRoute} />
          </AppStateProvider>
        </LanguageProvider>
      </ThemeProvider>
    </NavigationContainer>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('TransferByIPAScreen', () => {
  test('shows error for invalid IPA after blur', async () => {
    await renderScreen();
    // Find the TextInput by its placeholder
    const input = screen.getByPlaceholderText('username');
    await act(async () => {
      fireEvent.changeText(input, 'ab');
    });
    await act(async () => {
      fireEvent(input, 'blur');
    });

    await waitFor(() => {
      expect(screen.getByText(/min 3/i)).toBeTruthy();
    });
  });

  test('resolves a valid IPA and calls resolveAddress', async () => {
    mockResolveAddress.mockResolvedValueOnce({ name: 'Nour Ibrahim', nameAr: 'نور إبراهيم' });

    await renderScreen();

    await act(async () => {
      fireEvent.changeText(screen.getByTestId('ipa-input'), 'nour.ibrahim');
    });

    // The hook debounces for 700ms then calls resolveAddress
    await waitFor(() => {
      expect(mockResolveAddress).toHaveBeenCalledWith('nour.ibrahim@swiftflow');
    }, { timeout: 3000 });
  });
});

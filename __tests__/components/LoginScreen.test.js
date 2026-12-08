import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { ThemeProvider } from '../../src/theme';
import { LanguageProvider } from '../../src/i18n';
import { AppStateProvider } from '../../src/state/AppState';
import { ApiError } from '../../src/services/api/client';

const mockLogin = jest.fn();
jest.mock('../../src/services/api/auth', () => ({
  login: (...args) => mockLogin(...args),
  logout: jest.fn(),
}));
jest.mock('../../src/services/api/accounts', () => ({ getAccounts: jest.fn().mockResolvedValue({ accounts: [] }) }));
jest.mock('../../src/services/api/ipas', () => ({ getIPAs: jest.fn().mockResolvedValue([]) }));
jest.mock('../../src/services/api/notifications', () => ({ getNotifications: jest.fn().mockResolvedValue([]) }));
jest.mock('../../src/services/api/devices', () => ({ getDevices: jest.fn().mockResolvedValue([]) }));
jest.mock('../../src/services/api/me', () => ({}));

import LoginScreen from '../../src/screens/auth/LoginScreen';

const mockNavigation = { navigate: jest.fn() };

async function renderLogin() {
  await render(
    <ThemeProvider>
      <LanguageProvider>
        <AppStateProvider>
          <LoginScreen navigation={mockNavigation} />
        </AppStateProvider>
      </LanguageProvider>
    </ThemeProvider>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('LoginScreen', () => {
  test('login button is disabled with empty phone', async () => {
    await renderLogin();
    const loginBtn = screen.getByText('Log In');
    expect(loginBtn).toBeTruthy();
    fireEvent.press(loginBtn);
    expect(mockLogin).not.toHaveBeenCalled();
  });

  test('login button is disabled with invalid phone (too short)', async () => {
    await renderLogin();
    const phoneInput = screen.getByPlaceholderText('01X XXXX XXXX');
    fireEvent.changeText(phoneInput, '0101');
    fireEvent.press(screen.getByText('Log In'));
    expect(screen.queryByText('Enter your PIN')).toBeNull();
    expect(mockLogin).not.toHaveBeenCalled();
  });

  test('valid phone proceeds to PIN step and calls authApi.login', async () => {
    mockLogin.mockResolvedValueOnce({ user: { full_name: 'Test User', phone: '01012345678' } });

    await renderLogin();

    await act(async () => {
      fireEvent.changeText(screen.getByPlaceholderText('01X XXXX XXXX'), '01012345678');
    });

    await act(async () => {
      fireEvent.press(screen.getByTestId('login-button'));
    });

    await waitFor(() => {
      expect(screen.getByText('Enter your PIN')).toBeTruthy();
    });

    // Press each PIN digit one at a time, waiting for re-render between presses
    for (const d of ['1', '2', '3', '4', '5', '6']) {
      await act(async () => {
        fireEvent.press(screen.getByTestId(`pin-key-${d}`));
      });
    }

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith(
        expect.objectContaining({ phone: '01012345678', pin: '123456' }),
      );
    });
  });

  test('WRONG_PIN shows "attempts left" message', async () => {
    mockLogin.mockRejectedValueOnce(
      new ApiError(422, 'WRONG_PIN', 'Incorrect PIN', { attemptsLeft: 2 }),
    );

    await renderLogin();

    await act(async () => {
      fireEvent.changeText(screen.getByPlaceholderText('01X XXXX XXXX'), '01012345678');
    });

    await act(async () => {
      fireEvent.press(screen.getByTestId('login-button'));
    });

    await waitFor(() => expect(screen.getByText('Enter your PIN')).toBeTruthy());

    for (const d of ['9', '9', '9', '9', '9', '9']) {
      await act(async () => {
        fireEvent.press(screen.getByTestId(`pin-key-${d}`));
      });
    }

    await waitFor(() => {
      expect(screen.getByText(/Incorrect PIN/)).toBeTruthy();
      expect(screen.getByText(/2 attempts left/)).toBeTruthy();
    });
  });

  test('PIN_LOCKED shows locked message', async () => {
    mockLogin.mockRejectedValueOnce(
      new ApiError(423, 'PIN_LOCKED', 'PIN locked', { minutesRemaining: 15 }),
    );

    await renderLogin();

    await act(async () => {
      fireEvent.changeText(screen.getByPlaceholderText('01X XXXX XXXX'), '01012345678');
    });

    await act(async () => {
      fireEvent.press(screen.getByTestId('login-button'));
    });

    await waitFor(() => expect(screen.getByText('Enter your PIN')).toBeTruthy());

    for (const d of ['0', '0', '0', '0', '0', '0']) {
      await act(async () => {
        fireEvent.press(screen.getByTestId(`pin-key-${d}`));
      });
    }

    await waitFor(() => {
      expect(screen.getByText(/locked/i)).toBeTruthy();
      expect(screen.getByText(/15/)).toBeTruthy();
    });
  });
});

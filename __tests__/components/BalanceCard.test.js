import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '../../src/theme';
import { LanguageProvider } from '../../src/i18n';
import { AppStateProvider } from '../../src/state/AppState';
import BalanceCard from '../../src/components/BalanceCard';

jest.mock('../../src/services/api/auth', () => ({ logout: jest.fn() }));
jest.mock('../../src/services/api/accounts', () => ({ getAccounts: jest.fn().mockResolvedValue({ accounts: [] }) }));
jest.mock('../../src/services/api/ipas', () => ({ getIPAs: jest.fn().mockResolvedValue([]) }));
jest.mock('../../src/services/api/notifications', () => ({ getNotifications: jest.fn().mockResolvedValue([]) }));
jest.mock('../../src/services/api/devices', () => ({ getDevices: jest.fn().mockResolvedValue([]) }));
jest.mock('../../src/services/api/me', () => ({}));

describe('BalanceCard', () => {
  test('displays total balance from AppState (starts at 0)', async () => {
    await render(
      <ThemeProvider>
        <LanguageProvider>
          <AppStateProvider>
            <BalanceCard />
          </AppStateProvider>
        </LanguageProvider>
      </ThemeProvider>,
    );

    expect(screen.getByText(/0\.00/)).toBeTruthy();
  });

  test('displays EGP currency', async () => {
    await render(
      <ThemeProvider>
        <LanguageProvider>
          <AppStateProvider>
            <BalanceCard />
          </AppStateProvider>
        </LanguageProvider>
      </ThemeProvider>,
    );

    expect(screen.getByText('EGP')).toBeTruthy();
  });
});

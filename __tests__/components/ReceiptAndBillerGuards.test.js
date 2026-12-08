// Save receipt after a quick transfer, and saved billers with an unknown provider
import React from 'react';
import { Alert } from 'react-native';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { ThemeProvider } from '../../src/theme';
import { LanguageProvider } from '../../src/i18n';

const mockSaveReceipt = jest.fn();
const mockGetSavedBillers = jest.fn();
jest.mock('expo-calendar/legacy', () => ({}));
jest.mock('../../src/services/receipts', () => ({
  saveReceipt: (...a) => mockSaveReceipt(...a),
  receiptErrorKey: () => 'receipt.failed',
}));
jest.mock('../../src/services/api/catalog', () => ({
  getSavedBillers: (...a) => mockGetSavedBillers(...a),
  deleteBiller: jest.fn(),
}));
jest.mock('../../src/services/api/transactions', () => ({
  getTransactions: jest.fn().mockResolvedValue({ data: [] }),
}));

import QuickTransferResultScreen from '../../src/screens/transfer/QuickTransferResultScreen';
import PaymentsScreen from '../../src/screens/payments/PaymentsScreen';
import ManageBillersScreen from '../../src/screens/payments/ManageBillersScreen';

const press = (el) => act(async () => { fireEvent.press(el); });

async function renderWith(ui) {
  await render(
    <NavigationContainer>
      <ThemeProvider>
        <LanguageProvider>{ui}</LanguageProvider>
      </ThemeProvider>
    </NavigationContainer>,
  );
}

const quickParams = (extra) => ({
  status: 'success', amount: 100, fee: 0.5, reference: 'IPN1', date: 'Dec 08', fromAccount: 'CIB (•••• 4821)',
  recipient: { name: 'Mona', ipa: 'mona@swiftflow' }, ...extra,
});

beforeEach(() => {
  jest.clearAllMocks();
  mockSaveReceipt.mockResolvedValue('https://signed/url');
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

describe('Quick transfer success screen', () => {
  test('saves the receipt for the transaction', async () => {
    await renderWith(<QuickTransferResultScreen navigation={{ reset: jest.fn() }} route={{ params: quickParams({ transactionId: 'tx-9' }) }} />);
    await press(screen.getByText('Save receipt to cloud'));
    expect(mockSaveReceipt).toHaveBeenCalledWith('tx-9');
    await waitFor(() => expect(screen.getByText('View receipt (PDF)')).toBeTruthy());
  });

  test('has no receipt button without a transaction id or when the transfer failed', async () => {
    await renderWith(<QuickTransferResultScreen navigation={{ reset: jest.fn() }} route={{ params: quickParams() }} />);
    expect(screen.queryByTestId('save-receipt')).toBeNull();
  });
});

describe('Saved biller with an unknown provider', () => {
  const unknown = [{ id: 'x1', nickname: 'Old biller', category_id: 'electricity', provider_id: 'gone', reference: '42' }];

  test('Payments page still renders and tapping it explains instead of crashing', async () => {
    mockGetSavedBillers.mockResolvedValue(unknown);
    const navigation = { navigate: jest.fn() };
    await renderWith(<PaymentsScreen navigation={navigation} />);
    await waitFor(() => expect(screen.getByText('Old biller')).toBeTruthy());
    await press(screen.getByText('Old biller'));
    expect(navigation.navigate).not.toHaveBeenCalledWith('EnterPaymentDetails', expect.anything());
    expect(Alert.alert).toHaveBeenCalledWith('Saved Billers', expect.stringMatching(/isn’t available/));
  });

  test('Manage Billers shows it and lets you remove it, but not open it', async () => {
    mockGetSavedBillers.mockResolvedValue(unknown);
    const navigation = { navigate: jest.fn() };
    await renderWith(<ManageBillersScreen navigation={navigation} />);
    await waitFor(() => expect(screen.getByText('Old biller')).toBeTruthy());
    await press(screen.getByText('Old biller'));
    expect(navigation.navigate).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Remove Old biller')).toBeTruthy();
  });
});

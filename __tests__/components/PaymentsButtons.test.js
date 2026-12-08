// Manage and View All buttons on the Payments page, and the Manage Billers screen
import React from 'react';
import { Alert } from 'react-native';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { ThemeProvider } from '../../src/theme';
import { LanguageProvider } from '../../src/i18n';

const mockGetSavedBillers = jest.fn();
const mockDeleteBiller = jest.fn();
const mockGetTransactions = jest.fn();
jest.mock('expo-calendar/legacy', () => ({}));
jest.mock('../../src/services/api/catalog', () => ({
  getSavedBillers: (...a) => mockGetSavedBillers(...a),
  deleteBiller: (...a) => mockDeleteBiller(...a),
}));
jest.mock('../../src/services/api/transactions', () => ({
  getTransactions: (...a) => mockGetTransactions(...a),
  getTransaction: jest.fn(),
}));

import PaymentsScreen from '../../src/screens/payments/PaymentsScreen';
import ManageBillersScreen from '../../src/screens/payments/ManageBillersScreen';
import TransactionHistoryScreen from '../../src/screens/history/TransactionHistoryScreen';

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

const BILLERS = [
  { id: 'b1', nickname: 'Home electricity', category_id: 'electricity', provider_id: 'nced', reference: '123456789' },
  { id: 'b2', nickname: 'My mobile', category_id: 'mobile', provider_id: 'voda', reference: '01001234567' },
];

beforeEach(() => {
  jest.clearAllMocks();
  mockGetSavedBillers.mockResolvedValue(BILLERS);
  mockDeleteBiller.mockResolvedValue({ ok: true });
  mockGetTransactions.mockResolvedValue({ data: [] });
});

describe('Payments page buttons', () => {
  test('"View All" next to Recent Payments opens history filtered to bills', async () => {
    const navigation = { navigate: jest.fn() };
    await renderWith(<PaymentsScreen navigation={navigation} />);
    await waitFor(() => expect(screen.getByText('Recent Payments')).toBeTruthy());
    // first View All is Bill Categories, last one is Recent Payments
    const viewAll = screen.getAllByText('View All');
    await press(viewAll[0]);
    expect(navigation.navigate).toHaveBeenLastCalledWith('BillCategories');
    await press(viewAll[viewAll.length - 1]);
    expect(navigation.navigate).toHaveBeenLastCalledWith('TransactionHistory', { filter: 'bill' });
  });

  test('"Manage" next to Saved Billers opens Manage Billers', async () => {
    const navigation = { navigate: jest.fn() };
    await renderWith(<PaymentsScreen navigation={navigation} />);
    await waitFor(() => expect(screen.getByText('Manage')).toBeTruthy());
    await press(screen.getByText('Manage'));
    expect(navigation.navigate).toHaveBeenCalledWith('ManageBillers');
  });
});

describe('ManageBillersScreen', () => {
  test('lists saved billers and opens payment when one is tapped', async () => {
    const navigation = { navigate: jest.fn() };
    await renderWith(<ManageBillersScreen navigation={navigation} />);
    await waitFor(() => expect(screen.getByText('Home electricity')).toBeTruthy());
    expect(screen.getByText('My mobile')).toBeTruthy();
    await press(screen.getByText('Home electricity'));
    expect(navigation.navigate).toHaveBeenCalledWith('EnterPaymentDetails', {
      categoryId: 'electricity', providerId: 'nced', reference: '123456789',
    });
  });

  test('removes a biller after confirming', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation((title, msg, buttons) => {
      buttons?.find((b) => b.style === 'destructive')?.onPress();
    });
    await renderWith(<ManageBillersScreen navigation={{ navigate: jest.fn() }} />);
    await waitFor(() => expect(screen.getByText('Home electricity')).toBeTruthy());
    await press(screen.getByLabelText('Remove Home electricity'));
    expect(mockDeleteBiller).toHaveBeenCalledWith('b1');
    await waitFor(() => expect(screen.queryByText('Home electricity')).toBeNull());
    expect(screen.getByText('My mobile')).toBeTruthy();
  });

  test('shows an empty message and an Add biller button', async () => {
    mockGetSavedBillers.mockResolvedValue([]);
    const navigation = { navigate: jest.fn() };
    await renderWith(<ManageBillersScreen navigation={navigation} />);
    await waitFor(() => expect(screen.getByText(/No saved billers yet/)).toBeTruthy());
    await press(screen.getByText('Add biller'));
    expect(navigation.navigate).toHaveBeenCalledWith('BillCategories');
  });
});

describe('TransactionHistoryScreen with a filter', () => {
  test('starts on the Bills filter when opened with { filter: "bill" }', async () => {
    await renderWith(<TransactionHistoryScreen navigation={{ navigate: jest.fn() }} route={{ params: { filter: 'bill' } }} />);
    await waitFor(() => expect(mockGetTransactions).toHaveBeenCalledWith(expect.objectContaining({ type: 'bill' })));
    expect(mockGetTransactions).not.toHaveBeenCalledWith(expect.objectContaining({ type: undefined }));
  });

  test('ignores an unknown filter and shows everything', async () => {
    await renderWith(<TransactionHistoryScreen navigation={{ navigate: jest.fn() }} route={{ params: { filter: 'nope' } }} />);
    await waitFor(() => expect(mockGetTransactions).toHaveBeenCalledWith(expect.objectContaining({ type: undefined })));
  });
});

// Centralized API mocks for component tests.
// Import this file and jest.mock each service before the component import.

export const mockAuthApi = {
  login: jest.fn(),
  signup: jest.fn(),
  verifyOtp: jest.fn(),
  setPin: jest.fn(),
  logout: jest.fn(),
};

export const mockAccountsApi = {
  getAccounts: jest.fn().mockResolvedValue({ accounts: [] }),
  getAccount: jest.fn(),
  linkAccount: jest.fn(),
};

export const mockIpasApi = {
  getIPAs: jest.fn().mockResolvedValue([]),
  createIPA: jest.fn(),
  setDefault: jest.fn(),
  deleteIPA: jest.fn(),
  checkHandle: jest.fn(),
  resolveAddress: jest.fn(),
};

export const mockNotificationsApi = {
  getNotifications: jest.fn().mockResolvedValue([]),
  markRead: jest.fn(),
  markAllRead: jest.fn(),
  deleteNotification: jest.fn(),
};

export const mockDevicesApi = {
  getDevices: jest.fn().mockResolvedValue([]),
  removeDevice: jest.fn(),
  removeOtherDevices: jest.fn(),
};

export const mockMeApi = {
  getProfile: jest.fn(),
  updateSettings: jest.fn(),
  changePin: jest.fn(),
};

export const mockTransactionsApi = {
  getTransactions: jest.fn().mockResolvedValue({ data: [] }),
  getTransaction: jest.fn(),
};

export const mockRecipientsApi = {
  getRecipients: jest.fn().mockResolvedValue([]),
  addRecipient: jest.fn(),
  toggleFavorite: jest.fn(),
};

export const mockTransfersApi = {
  transfer: jest.fn(),
  resolveMobile: jest.fn(),
};

export const mockBillsApi = {
  inquire: jest.fn(),
  pay: jest.fn(),
};

export const mockCatalogApi = {
  getConfig: jest.fn(),
  getBanks: jest.fn().mockResolvedValue([]),
  getBillCategories: jest.fn().mockResolvedValue([]),
  getProviders: jest.fn().mockResolvedValue({}),
  getFAQs: jest.fn().mockResolvedValue([]),
  getSavedBillers: jest.fn().mockResolvedValue([]),
  saveBiller: jest.fn(),
  deleteBiller: jest.fn(),
  submitSupportTicket: jest.fn(),
};

export function setupApiMocks() {
  jest.mock('../../../src/services/api/auth', () => mockAuthApi);
  jest.mock('../../../src/services/api/accounts', () => mockAccountsApi);
  jest.mock('../../../src/services/api/ipas', () => mockIpasApi);
  jest.mock('../../../src/services/api/notifications', () => mockNotificationsApi);
  jest.mock('../../../src/services/api/devices', () => mockDevicesApi);
  jest.mock('../../../src/services/api/me', () => mockMeApi);
  jest.mock('../../../src/services/api/transactions', () => mockTransactionsApi);
  jest.mock('../../../src/services/api/recipients', () => mockRecipientsApi);
  jest.mock('../../../src/services/api/transfers', () => mockTransfersApi);
  jest.mock('../../../src/services/api/bills', () => mockBillsApi);
  jest.mock('../../../src/services/api/catalog', () => mockCatalogApi);
}

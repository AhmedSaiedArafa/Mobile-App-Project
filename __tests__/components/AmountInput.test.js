import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '../../src/theme';
import { LanguageProvider } from '../../src/i18n';
import AmountInput from '../../src/components/AmountInput';

async function renderAmount(props = {}) {
  const defaults = { value: '', onChange: jest.fn() };
  await render(
    <ThemeProvider>
      <LanguageProvider>
        <AmountInput {...defaults} {...props} />
      </LanguageProvider>
    </ThemeProvider>,
  );
}

describe('AmountInput', () => {
  test('displays error text', async () => {
    await renderAmount({ error: 'Insufficient balance' });
    expect(screen.getByText('Insufficient balance')).toBeTruthy();
  });

  test('displays helper when no error', async () => {
    await renderAmount({ helper: 'Fee: 0.50 EGP' });
    expect(screen.getByText('Fee: 0.50 EGP')).toBeTruthy();
  });

  test('displays EGP currency label', async () => {
    await renderAmount({});
    expect(screen.getByText('EGP')).toBeTruthy();
  });
});

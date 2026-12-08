import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '../../src/theme';
import { LanguageProvider } from '../../src/i18n';
import TextField from '../../src/components/TextField';

async function renderField(props = {}) {
  await render(
    <ThemeProvider>
      <LanguageProvider>
        <TextField {...props} />
      </LanguageProvider>
    </ThemeProvider>,
  );
}

describe('TextField', () => {
  test('displays error text when error prop is provided', async () => {
    await renderField({ error: 'This field is required' });
    expect(screen.getByText('This field is required')).toBeTruthy();
  });

  test('displays helper text when no error', async () => {
    await renderField({ helper: 'Enter your name' });
    expect(screen.getByText('Enter your name')).toBeTruthy();
  });

  test('displays label', async () => {
    await renderField({ label: 'Phone Number' });
    expect(screen.getByText('Phone Number')).toBeTruthy();
  });

  test('error takes precedence over helper', async () => {
    await renderField({ error: 'Bad input', helper: 'Help text' });
    expect(screen.getByText('Bad input')).toBeTruthy();
    expect(screen.queryByText('Help text')).toBeNull();
  });
});

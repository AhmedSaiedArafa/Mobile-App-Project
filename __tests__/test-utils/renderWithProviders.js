import React from 'react';
import { render } from '@testing-library/react-native';
import { ThemeProvider } from '../../src/theme';
import { LanguageProvider } from '../../src/i18n';
import { AppStateProvider } from '../../src/state/AppState';

export function renderWithProviders(ui, options = {}) {
  function Wrapper({ children }) {
    return (
      <ThemeProvider>
        <LanguageProvider>
          <AppStateProvider>
            {children}
          </AppStateProvider>
        </LanguageProvider>
      </ThemeProvider>
    );
  }
  return render(ui, { wrapper: Wrapper, ...options });
}

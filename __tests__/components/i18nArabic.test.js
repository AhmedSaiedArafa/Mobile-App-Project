import React from 'react';
import { render, screen, act } from '@testing-library/react-native';
import { Text, View } from 'react-native';
import { LanguageProvider, useI18n } from '../../src/i18n';

let switchToAr;

function LangProbe() {
  const { t, lang, setLang, isRTL, money } = useI18n();
  switchToAr = () => setLang('ar');
  return (
    <View>
      <Text testID="lang">{lang}</Text>
      <Text testID="egp">{t('common.egp')}</Text>
      <Text testID="cancel">{t('common.cancel')}</Text>
      <Text testID="tryAgain">{t('common.tryAgain')}</Text>
      <Text testID="money">{money(1250)}</Text>
      <Text testID="rtl">{isRTL ? 'rtl' : 'ltr'}</Text>
    </View>
  );
}

describe('i18n Arabic switch', () => {
  test('starts in English then switches to Arabic', async () => {
    await render(
      <LanguageProvider>
        <LangProbe />
      </LanguageProvider>,
    );

    expect(screen.getByTestId('lang').props.children).toBe('en');
    expect(screen.getByTestId('egp').props.children).toBe('EGP');
    expect(screen.getByTestId('cancel').props.children).toBe('Cancel');
    expect(screen.getByTestId('tryAgain').props.children).toBe('Try Again');
    expect(screen.getByTestId('rtl').props.children).toBe('ltr');

    await act(() => {
      switchToAr();
    });

    expect(screen.getByTestId('lang').props.children).toBe('ar');
    expect(screen.getByTestId('egp').props.children).toBe('ج.م');
    expect(screen.getByTestId('cancel').props.children).toBe('إلغاء');
    expect(screen.getByTestId('tryAgain').props.children).toBe('حاول مرة أخرى');
    expect(screen.getByTestId('rtl').props.children).toBe('rtl');
  });

  test('money() uses Arabic currency label', async () => {
    await render(
      <LanguageProvider>
        <LangProbe />
      </LanguageProvider>,
    );

    await act(() => {
      switchToAr();
    });

    const moneyText = screen.getByTestId('money').props.children;
    expect(moneyText).toContain('ج.م');
    expect(moneyText).toContain('1,250');
  });
});

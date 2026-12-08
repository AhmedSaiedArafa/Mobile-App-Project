import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '../../src/theme';
import PinPad from '../../src/components/PinPad';

async function renderPinPad(props = {}) {
  const defaults = { value: '', onChange: jest.fn(), onComplete: jest.fn() };
  await render(
    <ThemeProvider>
      <PinPad {...defaults} {...props} />
    </ThemeProvider>,
  );
}

describe('PinPad', () => {
  test('tapping a digit calls onChange with that digit appended', async () => {
    const onChange = jest.fn();
    await renderPinPad({ value: '', onChange });

    fireEvent.press(screen.getByTestId('pin-key-1'));
    expect(onChange).toHaveBeenCalledWith('1');
  });

  test('tapping digits fills up and calls onComplete after 6', async () => {
    const onChange = jest.fn();
    const onComplete = jest.fn();

    await renderPinPad({ value: '12345', onChange, onComplete });
    fireEvent.press(screen.getByTestId('pin-key-6'));

    expect(onChange).toHaveBeenCalledWith('123456');
    expect(onComplete).toHaveBeenCalledWith('123456');
  });

  test('delete key removes last digit', async () => {
    const onChange = jest.fn();
    await renderPinPad({ value: '123', onChange });

    fireEvent.press(screen.getByTestId('pin-key-del'));
    expect(onChange).toHaveBeenCalledWith('12');
  });

  test('displays error text when error prop is set', async () => {
    await renderPinPad({ value: '123', error: 'Incorrect PIN' });
    expect(screen.getByText('Incorrect PIN')).toBeTruthy();
  });
});

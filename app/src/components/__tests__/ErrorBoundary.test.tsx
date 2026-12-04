import React from 'react';
import { Text } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { ErrorBoundary } from '@/components/ErrorBoundary';

function Boom({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error('Simulated crash');
  return <Text>Konten normal</Text>;
}

describe('ErrorBoundary', () => {
  const originalError = console.error;
  beforeEach(() => {
    console.error = jest.fn();
  });
  afterEach(() => {
    console.error = originalError;
  });

  it('menangkap error render dan menampilkan fallback ramah + tombol muat ulang', async () => {
    let shouldThrow = true;
    const { getByText, rerender } = await render(
      <ErrorBoundary>
        <Boom shouldThrow={shouldThrow} />
      </ErrorBoundary>,
    );

    expect(getByText('Terjadi kendala pada aplikasi')).toBeTruthy();
    expect(getByText('Simulated crash')).toBeTruthy();

    shouldThrow = false;
    await rerender(
      <ErrorBoundary>
        <Boom shouldThrow={shouldThrow} />
      </ErrorBoundary>,
    );
    await fireEvent.press(getByText('Muat ulang'));
    expect(getByText('Konten normal')).toBeTruthy();
  });
});

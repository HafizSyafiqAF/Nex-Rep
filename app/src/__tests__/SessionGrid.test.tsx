import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-router', () => ({
  useRouter: () => ({ back: jest.fn(), replace: jest.fn(), push: jest.fn() }),
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  selectionAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('@expo/vector-icons', () => {
  const ReactLib = require('react');
  const { Text } = require('react-native');
  return {
    Ionicons: ({ name }: { name: string }) => ReactLib.createElement(Text, null, name),
  };
});

import SessionScreen from '../../app/session';
import { StoreProvider } from '@/store/StoreContext';
import { Repo } from '@/services/repository';
import { initialState } from '@/store/reducer';
import { TRAINEE_ACCOUNT } from '@/store/seedAccounts';
import { AppState } from '@/types';

const noopRepo: Repo = {
  getState: async () => null,
  saveState: async () => {},
  clearState: async () => {},
  listClients: async () => [],
  listRoutines: async () => [],
  listSessions: async () => [],
  listTemplates: async () => [],
};

const makeActiveState = (): AppState => ({
  ...initialState,
  hydrated: true,
  account: { ...TRAINEE_ACCOUNT, unit: 'kg', hapticEnabled: true },
  activeSession: {
    id: 'as-test',
    routineId: 'rt-1',
    name: 'Push Day Test',
    startedAt: Date.now() - 60_000,
    mutated: false,
    restTimerEndsAt: null,
    restExerciseName: null,
    exercises: [
      {
        id: 'se-1',
        exerciseId: 'ex-bench',
        name: 'Barbell Bench Press',
        muscle: 'Chest',
        restSeconds: 120,
        sets: [{ id: 'st-1', setType: '1', weight: null, reps: null, done: false }],
      },
    ],
  },
});

describe('SessionGrid', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('mengisi beban & reps lalu menandai set selesai memperbarui progress', async () => {
    const { getAllByPlaceholderText, getByLabelText, getByText, unmount } = await render(
      <StoreProvider repo={noopRepo} initialOverride={makeActiveState()}>
        <SessionScreen />
      </StoreProvider>,
    );

    expect(getByText('0/1')).toBeTruthy();

    const [weightInput, repsInput] = getAllByPlaceholderText('0');
    await fireEvent.changeText(weightInput, '80');
    await fireEvent.changeText(repsInput, '8');
    await fireEvent.press(getByLabelText('Tandai set 1 selesai'));

    expect(getByText('1/1')).toBeTruthy();
    await unmount();
  });

  it('menampilkan banner anti-typo saat beban melebihi 400 kg', async () => {
    const { getAllByPlaceholderText, getByText, queryByText, unmount } = await render(
      <StoreProvider repo={noopRepo} initialOverride={makeActiveState()}>
        <SessionScreen />
      </StoreProvider>,
    );

    expect(queryByText(/Beban > 400 kg terdeteksi/)).toBeNull();

    const [weightInput] = getAllByPlaceholderText('0');
    await fireEvent.changeText(weightInput, '450');

    expect(getByText(/Beban > 400 kg terdeteksi/)).toBeTruthy();
    await unmount();
  });

  it('menerima desimal berkoma (keyboard iOS Indonesia) tanpa menghapus koma', async () => {
    const { getAllByPlaceholderText, getByLabelText, getByText, unmount } = await render(
      <StoreProvider repo={noopRepo} initialOverride={makeActiveState()}>
        <SessionScreen />
      </StoreProvider>,
    );

    const [weightInput, repsInput] = getAllByPlaceholderText('0');
    await fireEvent.changeText(weightInput, '80,');
    expect(weightInput.props.value).toBe('80,');

    await fireEvent.changeText(weightInput, '80,5');
    expect(weightInput.props.value).toBe('80,5');

    await fireEvent.changeText(repsInput, '8');
    await fireEvent.press(getByLabelText('Tandai set 1 selesai'));

    expect(getByText('1/1')).toBeTruthy();
    await unmount();
  });

  it('mengizinkan 0 kg (bodyweight) ditandai selesai tetapi tetap menolak jika beban kosong', async () => {
    const { getAllByPlaceholderText, getByLabelText, getByText, unmount } = await render(
      <StoreProvider repo={noopRepo} initialOverride={makeActiveState()}>
        <SessionScreen />
      </StoreProvider>,
    );

    const [weightInput, repsInput] = getAllByPlaceholderText('0');
    await fireEvent.changeText(repsInput, '12');
    await fireEvent.press(getByLabelText('Tandai set 1 selesai'));
    expect(getByText('0/1')).toBeTruthy();

    await fireEvent.changeText(weightInput, '0');
    await fireEvent.press(getByLabelText('Tandai set 1 selesai'));
    expect(getByText('1/1')).toBeTruthy();
    await unmount();
  });
});

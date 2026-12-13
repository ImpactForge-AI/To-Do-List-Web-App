import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {act} from 'react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import type {SessionAdapter} from '../session/context';
import {SessionProvider} from '../session/provider';
import {useProfile, type ProfileAdapter} from './context';
import {ProfileProvider} from './provider';
import type {Profile} from './types';

afterEach(cleanup);

const profile: Profile = {
  id: 'u1', name: 'Ada',
  createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
};
const session: SessionAdapter = {
  getSession: async () => ({id: 'u1', email: 'ada@example.com', name: 'Ada'}),
  onChange: () => () => {},
  signIn: async () => ({ok: true}),
  signUp: async () => ({ok: true, confirmationRequired: true}),
  signOut: async () => {},
  resendConfirmation: async () => ({ok: true}),
  sendPasswordReset: async () => ({ok: true}),
  updatePassword: async () => ({ok: true}),
  exchangeCodeForSession: async () => ({ok: true}),
  verifyOtp: async () => ({ok: true}),
};
const adapterWith = (overrides: Partial<ProfileAdapter> = {}): ProfileAdapter => ({
  load: async () => profile,
  updateName: async () => ({ok: true, value: profile}),
  ...overrides,
});
const Probe = () => {
  const {status, data, error, updateName} = useProfile();
  return (
    <div>
      <span>{`${status}:${data?.name ?? 'none'}:${error ?? 'none'}`}</span>
      <button onClick={() => void updateName('Grace')}>rename</button>
    </div>
  );
};
const renderWith = (adapter: ProfileAdapter) => render(
  <SessionProvider adapter={session}>
    <ProfileProvider adapter={adapter}><Probe /></ProfileProvider>
  </SessionProvider>,
);

describe('profile provider', () => {
  it('loads the authenticated user profile', async () => {
    renderWith(adapterWith());
    expect(await screen.findByText('ready:Ada:none')).toBeTruthy();
  });

  it('shows an empty state when no profile row exists', async () => {
    renderWith(adapterWith({load: async () => null}));
    expect(await screen.findByText('empty:none:none')).toBeTruthy();
  });

  it('reports load failures', async () => {
    renderWith(adapterWith({load: async () => ({ok: false, error: 'Network down'})}));
    expect(await screen.findByText(/Network down/)).toBeTruthy();
  });

  it('applies a successful name update', async () => {
    const updateName = vi.fn(async () => ({ok: true as const, value: {...profile, name: 'Grace'}}));
    renderWith(adapterWith({updateName}));
    expect(await screen.findByText('ready:Ada:none')).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByText('rename'));
    });
    expect(updateName).toHaveBeenCalledWith('Grace');
    expect(await screen.findByText('ready:Grace:none')).toBeTruthy();
  });

  it('keeps the old name and reports a failed update', async () => {
    renderWith(adapterWith({updateName: async () => ({ok: false, error: 'Rejected'})}));
    expect(await screen.findByText('ready:Ada:none')).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByText('rename'));
    });
    expect(await screen.findByText(/Rejected/)).toBeTruthy();
    expect(screen.getByText(/ready:Ada:/)).toBeTruthy();
  });
});

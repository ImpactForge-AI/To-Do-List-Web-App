import {createContext, useContext} from 'react';
import type {Profile, Result} from './types';

export type ProfileAdapter = {
  load: () => Promise<Profile | null | {ok: false; error: string}>;
  updateName: (name: string) => Promise<Result<Profile>>;
};

export type ProfileStatus = 'loading' | 'ready' | 'empty' | 'error';

export type ProfileValue = {
  status: ProfileStatus;
  data: Profile | null;
  error: string | null;
  refresh: () => Promise<void>;
  updateName: ProfileAdapter['updateName'];
};

export const ProfileContext = createContext<ProfileValue | null>(null);

export function useProfile() {
  const value = useContext(ProfileContext);
  if (!value) throw new Error('useProfile must be used inside ProfileProvider');
  return value;
}

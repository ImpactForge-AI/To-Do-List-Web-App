import {Text} from '@astryxdesign/core/Text';
import type {ReactNode} from 'react';
import {Navigate, useLocation} from 'react-router-dom';
import {useSession} from '../../modules/session/context';

const Loading = () => <Text type="body" color="secondary">Loading…</Text>;

export function RequireAuth({children}: {children: ReactNode}) {
  const {status} = useSession();
  const location = useLocation();
  if (status === 'loading') return <Loading />;
  if (status === 'anonymous') {
    return <Navigate to="/login" replace state={{from: location.pathname}} />;
  }
  return children;
}

export function GuestOnly({children}: {children: ReactNode}) {
  const {status} = useSession();
  if (status === 'loading') return <Loading />;
  if (status === 'authenticated') return <Navigate to="/" replace />;
  return children;
}

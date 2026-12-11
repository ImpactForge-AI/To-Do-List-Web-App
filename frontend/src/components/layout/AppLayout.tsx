import {AppShell} from '@astryxdesign/core/AppShell';
import {VStack} from '@astryxdesign/core/Stack';
import type {ReactNode} from 'react';
import {AppHeader} from './AppHeader';
import {AppSidebar} from './AppSidebar';

/** Persistent sidebar above lg, AppShell's generated drawer below it. */
export function AppLayout({children}: {children: ReactNode}) {
  return (
    <VStack className="atf-app-frame" gap={0}>
      <AppShell
        contentPadding={0}
        variant="surface"
        topNav={<AppHeader />}
        sideNav={<AppSidebar />}
        mobileNav={{breakpoint: 'lg'}}>
        {children}
      </AppShell>
    </VStack>
  );
}

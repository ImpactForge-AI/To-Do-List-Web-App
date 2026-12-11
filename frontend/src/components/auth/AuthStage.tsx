import {Center} from '@astryxdesign/core/Center';
import {VStack} from '@astryxdesign/core/Stack';
import type {ReactNode} from 'react';
import {Brand} from '../ui/Brand';

/** Shared frame for the authentication screens, copied from the prototype. */
export function AuthStage({
  children,
  stageClassName = 'atf-auth-stage',
  maxWidth = 460,
}: {
  children: ReactNode;
  stageClassName?: string;
  maxWidth?: number;
}) {
  return (
    <VStack className={stageClassName} gap={0} minHeight="100dvh">
      <Center role="main" axis="both" padding={6}>
        <VStack gap={5} maxWidth={maxWidth} width="100%" className="atf-auth-wrap">
          <Brand tagline />
          {children}
        </VStack>
      </Center>
    </VStack>
  );
}

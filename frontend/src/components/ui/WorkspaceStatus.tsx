import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/Stack';

export function WorkspaceLoading() {
  return (
    <Card padding={6} width="100%">
      <Text type="body" color="secondary">Loading your workspace…</Text>
    </Card>
  );
}

export function WorkspaceError({error, onRetry}: {error: string; onRetry: () => void}) {
  return (
    <Banner
      status="error"
      title="Could not load your workspace"
      description={error}
      endContent={<Button label="Retry" variant="secondary" size="sm" onClick={onRetry} />}
    />
  );
}

export function PageState({children}: {children: React.ReactNode}) {
  return <VStack className="atf-page" gap={4} padding={6}>{children}</VStack>;
}

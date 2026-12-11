import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {AuthStage} from '../components/auth/AuthStage';

export default function Welcome() {
  return (
    <AuthStage maxWidth={520}>
      <VStack className="atf-auth-card" gap={0}>
        <Card padding={8} width="100%">
          <VStack gap={4}>
            <VStack gap={1}>
              <Heading level={1} accessibilityLevel={1}>Good to have you</Heading>
              <Text type="body" color="secondary">
                Your To Do List workspace is ready.
              </Text>
            </VStack>
            <Button label="Go to my workspace" variant="primary" size="lg" width="100%" href="/" />
          </VStack>
        </Card>
      </VStack>
    </AuthStage>
  );
}

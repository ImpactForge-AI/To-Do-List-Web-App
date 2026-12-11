import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {Brand} from '../components/ui/Brand';
import {useSession} from '../modules/session/context';

/** Minimal protected destination: enough to exercise route protection and logout. */
export default function Home() {
  const {user, signOut} = useSession();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const logout = async () => {
    setIsLoading(true);
    await signOut();
    setIsLoading(false);
    navigate('/login', {replace: true});
  };

  return (
    <VStack className="atf-app-frame" gap={0} minHeight="100dvh">
      <VStack className="atf-page" gap={5} padding={6} hAlign="center" vAlign="center">
        <Brand tagline />
        <Card padding={6}>
          <VStack gap={3}>
            <Heading level={1} accessibilityLevel={1}>To Do List</Heading>
            <Text type="body" color="secondary">
              Signed in as {user?.email ?? user?.name ?? 'you'}. Your workspace is ready.
            </Text>
            <Button label="Log out" variant="secondary" isLoading={isLoading} onClick={logout} />
          </VStack>
        </Card>
      </VStack>
    </VStack>
  );
}

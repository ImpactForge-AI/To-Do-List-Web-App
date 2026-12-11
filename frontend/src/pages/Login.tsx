import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {Link} from '@astryxdesign/core/Link';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {ArrowRight} from 'lucide-react';
import {useState} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import {AuthStage} from '../components/auth/AuthStage';
import {PasswordField} from '../components/ui/PasswordField';
import {useSession} from '../modules/session/context';
import {isValidEmail} from '../modules/validation';

export default function Login() {
  const {signIn} = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setAttempted(true);
    setError(null);
    if (!isValidEmail(email) || !password || isLoading) return;
    setIsLoading(true);
    const result = await signIn(email.trim(), password);
    setIsLoading(false);
    if (!result.ok) {
      setError(result.error ?? 'Unable to log in.');
      return;
    }
    const from = (location.state as {from?: string} | null)?.from;
    navigate(from && from.startsWith('/') ? from : '/', {replace: true});
  };

  return (
    <AuthStage>
      <VStack className="atf-auth-card" gap={0}>
        <Card padding={8} width="100%">
          <VStack gap={5}>
            <VStack gap={1}>
              <Heading level={1} accessibilityLevel={1}>Welcome back</Heading>
              <Text type="body" color="secondary">
                Log in to pick up right where you left off.
              </Text>
            </VStack>

            {error ? (
              <Banner
                status="error"
                title="Could not log in"
                description={error}
                isDismissable
                onDismiss={() => setError(null)}
              />
            ) : null}

            <VStack gap={3}>
              <TextInput
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={value => {
                  setEmail(value);
                  setError(null);
                }}
                autoComplete="email"
                status={
                  attempted && !isValidEmail(email)
                    ? {type: 'error', message: 'Enter a valid email address.'}
                    : undefined
                }
              />
              <PasswordField
                label="Password"
                value={password}
                onChange={value => {
                  setPassword(value);
                  setError(null);
                }}
                placeholder="Enter your password"
                autoComplete="current-password"
                status={
                  attempted && !password
                    ? {type: 'error', message: 'Enter your password.'}
                    : undefined
                }
              />
            </VStack>

            <HStack hAlign="end">
              <Link href="/forgot-password" type="supporting">Forgot password?</Link>
            </HStack>

            <Button
              label="Log in"
              variant="primary"
              size="lg"
              width="100%"
              endContent={<ArrowRight size={18} />}
              isLoading={isLoading}
              onClick={submit}
            />

            <HStack hAlign="center" gap={1} wrap="wrap">
              <Text type="supporting" color="secondary">New to To Do List?</Text>
              <Link href="/signup" weight="semibold">Create an account</Link>
            </HStack>
          </VStack>
        </Card>
      </VStack>
    </AuthStage>
  );
}

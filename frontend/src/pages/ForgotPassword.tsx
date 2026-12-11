import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {Icon} from '@astryxdesign/core/Icon';
import {Link} from '@astryxdesign/core/Link';
import {VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {ArrowRight, MailCheck} from 'lucide-react';
import {useState} from 'react';
import {AuthStage} from '../components/auth/AuthStage';
import {useSession} from '../modules/session/context';
import {isValidEmail} from '../modules/validation';

export default function ForgotPassword() {
  const {sendPasswordReset} = useSession();
  const [email, setEmail] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setAttempted(true);
    setError(null);
    if (!isValidEmail(email) || isLoading) return;
    setIsLoading(true);
    const result = await sendPasswordReset(email.trim());
    setIsLoading(false);
    if (!result.ok) setError(result.error ?? 'Unable to send the reset email.');
    else setSent(true);
  };

  return (
    <AuthStage>
      <VStack className="atf-auth-card" gap={0}>
        <Card padding={8} width="100%">
          {sent ? (
            <VStack gap={5} hAlign="center">
              <VStack className="atf-success-mark" hAlign="center" vAlign="center">
                <Icon icon={MailCheck} size="lg" color="inherit" />
              </VStack>
              <VStack gap={1} hAlign="center">
                <Heading level={1} accessibilityLevel={1}>Check your inbox</Heading>
                <Text type="body" color="secondary">
                  If an account exists for {email}, a password reset link is on its way.
                </Text>
              </VStack>
              <Button label="Back to login" variant="primary" size="lg" width="100%" href="/login" />
            </VStack>
          ) : (
            <VStack gap={5}>
              <VStack gap={1}>
                <Heading level={1} accessibilityLevel={1}>Reset your password</Heading>
                <Text type="body" color="secondary">
                  Enter your email and we will send you a reset link.
                </Text>
              </VStack>

              {error ? (
                <Banner status="error" title="Could not send email" description={error} isDismissable onDismiss={() => setError(null)} />
              ) : null}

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

              <Button
                label="Send reset link"
                variant="primary"
                size="lg"
                width="100%"
                endContent={<ArrowRight size={18} />}
                isLoading={isLoading}
                onClick={submit}
              />
              <VStack hAlign="center">
                <Link href="/login" type="supporting">Remembered it? Log in</Link>
              </VStack>
            </VStack>
          )}
        </Card>
      </VStack>
    </AuthStage>
  );
}

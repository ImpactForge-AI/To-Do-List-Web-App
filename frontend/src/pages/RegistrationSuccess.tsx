import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {Icon} from '@astryxdesign/core/Icon';
import {Link} from '@astryxdesign/core/Link';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {ArrowRight, Check, MailCheck} from 'lucide-react';
import {useState} from 'react';
import {useLocation} from 'react-router-dom';
import {AuthStage} from '../components/auth/AuthStage';
import {useSession} from '../modules/session/context';

export default function RegistrationSuccess() {
  const {resendConfirmation} = useSession();
  const location = useLocation();
  const email = (location.state as {email?: string} | null)?.email ?? '';
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resend = async () => {
    if (!email || isSending) return;
    setIsSending(true);
    setError(null);
    const result = await resendConfirmation(email);
    setIsSending(false);
    if (!result.ok) setError(result.error ?? 'Unable to resend the confirmation email.');
    else setMessage('Confirmation email sent. Check your inbox.');
  };

  return (
    <AuthStage>
      <VStack className="atf-auth-card" gap={0}>
        <Card padding={8} width="100%">
          <VStack gap={5} hAlign="center">
            <VStack className="atf-success-mark" hAlign="center" vAlign="center">
              <Icon icon={MailCheck} size="lg" color="inherit" />
            </VStack>
            <VStack gap={1} hAlign="center">
              <Heading level={1} accessibilityLevel={1}>Check your email</Heading>
              <Text type="body" color="secondary">
                We sent a confirmation link to {email || 'your email address'}. Follow it to
                finish creating your account. You are not signed in yet.
              </Text>
            </VStack>

            {error ? (
              <Banner status="error" title="Could not resend" description={error} isDismissable onDismiss={() => setError(null)} />
            ) : null}
            {message ? <Banner status="success" title="Email sent" description={message} /> : null}

            <VStack gap={2} className="atf-success-detail" padding={4}>
              <HStack gap={2} vAlign="center">
                <Icon icon={Check} size="sm" color="accent" />
                <Text type="supporting">Your account is awaiting confirmation</Text>
              </HStack>
            </VStack>

            <Button
              label="Resend confirmation"
              variant="primary"
              size="lg"
              width="100%"
              endContent={<ArrowRight size={18} />}
              isLoading={isSending}
              onClick={resend}
            />
            <HStack hAlign="center">
              <Link href="/login" type="supporting">Back to login</Link>
            </HStack>
          </VStack>
        </Card>
      </VStack>
    </AuthStage>
  );
}

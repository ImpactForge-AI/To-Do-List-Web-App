import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {useEffect, useRef, useState} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import {AuthStage} from '../components/auth/AuthStage';
import {readAuthCallback} from '../modules/session/callback';
import {useSession} from '../modules/session/context';

export default function AuthCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const {exchangeCodeForSession, verifyOtp, resendConfirmation} = useSession();
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const run = async () => {
      const callback = readAuthCallback(location.search, location.hash);
      if (callback.kind === 'error') {
        setError(callback.message);
        return;
      }
      if (callback.kind === 'otp') {
        const result = await verifyOtp(callback.tokenHash, callback.type);
        if (!result.ok) {
          setError(result.error ?? 'That confirmation link is no longer valid.');
          return;
        }
        const target =
          callback.type === 'recovery'
            ? '/auth/reset-password'
            : callback.next === '/'
              ? '/welcome'
              : callback.next;
        navigate(target, {replace: true});
        return;
      }
      if (callback.kind === 'code') {
        const result = await exchangeCodeForSession(callback.code);
        if (!result.ok) {
          setError(result.error ?? 'We could not complete sign-in.');
          return;
        }
        navigate(callback.next, {replace: true});
        return;
      }
      // The implicit flow is handled by the Supabase client's URL detection.
      navigate(callback.kind === 'implicit' ? callback.next : '/', {replace: true});
    };

    void run();
  }, [exchangeCodeForSession, location.hash, location.search, navigate, verifyOtp]);

  const resend = async () => {
    if (!email || isSending) return;
    setIsSending(true);
    const result = await resendConfirmation(email);
    setIsSending(false);
    if (!result.ok) setError(result.error ?? 'Unable to resend the confirmation email.');
    else setError('A new confirmation email is on its way. Check your inbox.');
  };

  return (
    <AuthStage>
      <VStack className="atf-auth-card" gap={0}>
        <Card padding={8} width="100%">
          <VStack gap={5}>
            <VStack gap={1}>
              <Heading level={1} accessibilityLevel={1}>
                {error ? 'Link problem' : 'Confirming…'}
              </Heading>
              <Text type="body" color="secondary">
                {error
                  ? 'This link may have expired or been used already. You can request a new one.'
                  : 'Just a moment while we finish signing you in.'}
              </Text>
            </VStack>

            {error ? (
              <Banner status="error" title="Unable to continue" description={error} />
            ) : null}

            {error ? (
              <VStack gap={3}>
                <TextInput
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={setEmail}
                  autoComplete="email"
                />
                <Button
                  label="Resend confirmation"
                  variant="primary"
                  isLoading={isSending}
                  onClick={resend}
                />
                <Button label="Back to login" variant="ghost" href="/login" />
              </VStack>
            ) : null}
          </VStack>
        </Card>
      </VStack>
    </AuthStage>
  );
}

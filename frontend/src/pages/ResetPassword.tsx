import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {Link} from '@astryxdesign/core/Link';
import {VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {useEffect, useRef, useState} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import {AuthStage} from '../components/auth/AuthStage';
import {PasswordField} from '../components/ui/PasswordField';
import {readAuthCallback} from '../modules/session/callback';
import {useSession} from '../modules/session/context';
import {passwordIssues} from '../modules/validation';

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const {status, verifyOtp, updatePassword} = useSession();
  const [otpState, setOtpState] = useState<'pending' | 'ok' | 'error'>('pending');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const started = useRef(false);

  const callback = readAuthCallback(location.search, location.hash);
  const tokenHash = callback.kind === 'otp' ? callback.tokenHash : null;
  const otpType = callback.kind === 'otp' ? callback.type : null;
  const isRecoveryOtp = tokenHash !== null && otpType === 'recovery';

  useEffect(() => {
    if (!tokenHash || !isRecoveryOtp || started.current) return;
    started.current = true;
    void verifyOtp(tokenHash, 'recovery').then(result => {
      setOtpState(result.ok ? 'ok' : 'error');
      if (!result.ok) setOtpError(result.error ?? null);
    });
  }, [isRecoveryOtp, tokenHash, verifyOtp]);

  const verifying = status === 'loading' || (isRecoveryOtp && otpState === 'pending');
  const ready = isRecoveryOtp ? otpState === 'ok' : status === 'authenticated';
  const linkError =
    callback.kind === 'error'
      ? callback.message
      : isRecoveryOtp && otpState === 'error'
        ? otpError ?? 'That reset link is no longer valid.'
        : !isRecoveryOtp && status === 'anonymous'
          ? 'Open the reset link from your email to choose a new password.'
          : null;
  const shownError = formError ?? linkError;

  const submit = async () => {
    setAttempted(true);
    setFormError(null);
    if (passwordIssues(password).length || !confirm || confirm !== password || isLoading) return;
    setIsLoading(true);
    const result = await updatePassword(password);
    setIsLoading(false);
    if (!result.ok) setFormError(result.error ?? 'Unable to update your password.');
    else navigate('/', {replace: true});
  };

  return (
    <AuthStage>
      <VStack className="atf-auth-card" gap={0}>
        <Card padding={8} width="100%">
          <VStack gap={5}>
            <VStack gap={1}>
              <Heading level={1} accessibilityLevel={1}>Choose a new password</Heading>
              <Text type="body" color="secondary">
                {verifying ? 'Checking your reset link…' : 'Use at least six characters and one number.'}
              </Text>
            </VStack>

            {shownError ? (
              <Banner status="error" title="Unable to reset password" description={shownError} />
            ) : null}

            {!verifying && !ready ? (
              <VStack hAlign="center">
                <Link href="/forgot-password" type="supporting">Request a new reset link</Link>
              </VStack>
            ) : null}

            {ready ? (
              <VStack gap={3}>
                <PasswordField
                  label="New password"
                  value={password}
                  onChange={setPassword}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  status={
                    attempted && passwordIssues(password).length
                      ? {type: 'error', message: 'Use 6+ characters and one number.'}
                      : undefined
                  }
                />
                <PasswordField
                  label="Confirm new password"
                  value={confirm}
                  onChange={setConfirm}
                  placeholder="Repeat new password"
                  autoComplete="new-password"
                  status={
                    attempted && confirm !== password
                      ? {type: 'error', message: 'Passwords do not match.'}
                      : undefined
                  }
                />
                <Button
                  label="Update password"
                  variant="primary"
                  size="lg"
                  width="100%"
                  isLoading={isLoading}
                  onClick={submit}
                />
              </VStack>
            ) : null}
          </VStack>
        </Card>
      </VStack>
    </AuthStage>
  );
}

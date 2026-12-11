import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput';
import {Heading} from '@astryxdesign/core/Heading';
import {Icon} from '@astryxdesign/core/Icon';
import {Link} from '@astryxdesign/core/Link';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {ArrowRight, Check, Circle} from 'lucide-react';
import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {AuthStage} from '../components/auth/AuthStage';
import {PasswordField} from '../components/ui/PasswordField';
import {useSession} from '../modules/session/context';
import {passwordRequirements, signupErrors} from '../modules/validation';

export default function Signup() {
  const {signUp} = useSession();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const errors = signupErrors({name, email, password, confirm, acceptedTerms});
  const requirements = passwordRequirements(password);

  const submit = async () => {
    setAttempted(true);
    setError(null);
    if (Object.keys(errors).length || isLoading) return;
    setIsLoading(true);
    const result = await signUp({name: name.trim(), email: email.trim(), password});
    setIsLoading(false);
    if (!result.ok) {
      setError(result.error ?? 'Unable to create the account.');
      return;
    }
    navigate('/signup/success', {state: {email: email.trim()}});
  };

  const requirement = (met: boolean, label: string) => (
    <HStack gap={2} vAlign="center">
      <Icon icon={met ? Check : Circle} size="xsm" color={met ? 'success' : 'secondary'} />
      <Text type="supporting" color={met ? 'primary' : 'secondary'}>{label}</Text>
    </HStack>
  );

  return (
    <AuthStage stageClassName="atf-auth-stage atf-auth-stage-signup" maxWidth={460}>
      <VStack className="atf-auth-card" gap={0}>
        <Card padding={8} width="100%">
          <VStack gap={5}>
            <VStack gap={1}>
              <Heading level={1} accessibilityLevel={1}>Create your account</Heading>
              <Text type="body" color="secondary">A calm place for everything on your mind.</Text>
            </VStack>

            {error ? (
              <Banner
                status="error"
                title="Account not created"
                description={error}
                isDismissable
                onDismiss={() => setError(null)}
              />
            ) : null}

            <VStack gap={3}>
              <TextInput
                label="Full name"
                placeholder="Alex Morgan"
                value={name}
                onChange={setName}
                autoComplete="name"
                status={attempted && errors.name ? {type: 'error', message: errors.name} : undefined}
              />
              <TextInput
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={setEmail}
                autoComplete="email"
                status={attempted && errors.email ? {type: 'error', message: errors.email} : undefined}
              />
              <HStack gap={3} wrap="wrap">
                <VStack className="atf-auth-field" gap={0}>
                  <PasswordField
                    label="Password"
                    value={password}
                    onChange={setPassword}
                    placeholder="At least 6 characters"
                    autoComplete="new-password"
                    status={
                      attempted && errors.password
                        ? {type: 'error', message: errors.password}
                        : undefined
                    }
                  />
                </VStack>
                <VStack className="atf-auth-field" gap={0}>
                  <PasswordField
                    label="Confirm password"
                    value={confirm}
                    onChange={setConfirm}
                    placeholder="Repeat password"
                    autoComplete="new-password"
                    status={
                      attempted && errors.confirm
                        ? {type: 'error', message: errors.confirm}
                        : undefined
                    }
                  />
                </VStack>
              </HStack>
              <VStack gap={1} padding={3} className="atf-password-guidance">
                {requirement(requirements.length, 'At least 6 characters')}
                {requirement(requirements.number, 'One number')}
              </VStack>
            </VStack>

            <VStack gap={2}>
              <CheckboxInput
                label="I agree to the terms and privacy policy"
                value={acceptedTerms}
                onChange={setAcceptedTerms}
                size="sm"
                status={
                  attempted && errors.terms ? {type: 'error', message: errors.terms} : undefined
                }
              />
            </VStack>

            <Button
              label="Create account"
              variant="primary"
              size="lg"
              width="100%"
              endContent={<ArrowRight size={18} />}
              isLoading={isLoading}
              onClick={submit}
            />

            <HStack hAlign="center" gap={1} wrap="wrap">
              <Text type="supporting" color="secondary">Already have an account?</Text>
              <Link href="/login" weight="semibold">Log in</Link>
            </HStack>
          </VStack>
        </Card>
      </VStack>
    </AuthStage>
  );
}

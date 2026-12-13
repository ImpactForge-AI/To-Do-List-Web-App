import {Banner} from '@astryxdesign/core/Banner';
import {BreadcrumbItem, Breadcrumbs} from '@astryxdesign/core/Breadcrumbs';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {Icon} from '@astryxdesign/core/Icon';
import {Link} from '@astryxdesign/core/Link';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {
  ArrowUpRight,
  Check,
  Circle,
  Info,
  LogOut,
  Monitor,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {AppLayout} from '../components/layout/AppLayout';
import {PasswordField} from '../components/ui/PasswordField';
import {useProfile} from '../modules/profile/context';
import {useSession} from '../modules/session/context';
import {useThemeMode} from '../modules/theme/context';
import type {ThemeMode} from '../modules/theme';
import {passwordIssues, passwordRequirements} from '../modules/validation';

type Section = 'appearance' | 'account';

export default function Settings() {
  const navigate = useNavigate();
  const {user, signOut, updatePassword} = useSession();
  const {data: profile} = useProfile();
  const {mode, setMode} = useThemeMode();
  const [active, setActive] = useState<Section>('appearance');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [isChanging, setIsChanging] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSaved, setPasswordSaved] = useState(false);

  const signOutNow = () => {
    void signOut().then(() => navigate('/login', {replace: true}));
  };

  const submitPassword = async () => {
    setAttempted(true);
    setPasswordError(null);
    setPasswordSaved(false);
    if (passwordIssues(newPassword).length || confirmPassword !== newPassword || isChanging) return;
    setIsChanging(true);
    const result = await updatePassword(newPassword);
    setIsChanging(false);
    if (!result.ok) {
      setPasswordError(result.error ?? 'Could not update your password.');
      return;
    }
    setPasswordSaved(true);
    setNewPassword('');
    setConfirmPassword('');
    setAttempted(false);
  };

  const sectionHeader = (eyebrow: string, title: string, description: string) => (
    <VStack gap={1}>
      <HStack className="atf-eyebrow">
        <Text type="supporting" weight="semibold">{eyebrow}</Text>
      </HStack>
      <Heading level={2}>{title}</Heading>
      <Text type="body" color="secondary">{description}</Text>
    </VStack>
  );

  const requirement = (met: boolean, label: string) => (
    <HStack gap={2} vAlign="center">
      <Icon icon={met ? Check : Circle} size="xsm" color={met ? 'success' : 'secondary'} />
      <Text type="supporting" color={met ? 'primary' : 'secondary'}>{label}</Text>
    </HStack>
  );

  const sections: {id: Section; label: string; icon: typeof Moon}[] = [
    {id: 'appearance', label: 'Appearance', icon: Moon},
    {id: 'account', label: 'Account & security', icon: ShieldCheck},
  ];

  const requirements = passwordRequirements(newPassword);
  const mismatch = attempted && confirmPassword !== newPassword;

  return (
    <AppLayout>
      <VStack gap={5} className="atf-page atf-settings-page">
        <Breadcrumbs variant="supporting">
          <BreadcrumbItem href="/">Dashboard</BreadcrumbItem>
          <BreadcrumbItem isCurrent>Settings</BreadcrumbItem>
        </Breadcrumbs>

        <VStack gap={1}>
          <HStack className="atf-eyebrow">
            <Text type="supporting" weight="semibold">PREFERENCES</Text>
          </HStack>
          <Heading level={1} accessibilityLevel={1}>Settings</Heading>
          <Text type="body" color="secondary">Make the workspace fit the way you work.</Text>
        </VStack>

        <HStack gap={6} vAlign="start" wrap="wrap" className="atf-settings-layout">
          <VStack gap={2} className="atf-settings-rail">
            <Text type="supporting" weight="semibold" color="secondary">Sections</Text>
            {sections.map(section => {
              const SectionIcon = section.icon;
              return (
                <Button
                  key={section.id}
                  label={section.label}
                  icon={<SectionIcon size={16} />}
                  variant={active === section.id ? 'secondary' : 'ghost'}
                  width="100%"
                  onClick={() => setActive(section.id)}
                />
              );
            })}
          </VStack>

          <VStack gap={4} className="atf-settings-panel">
            {active === 'appearance' ? (
              <Card padding={6}>
                <VStack gap={5}>
                  {sectionHeader(
                    'LOOK & FEEL',
                    'Appearance',
                    'Switch between the dark and light palettes, or follow your device.',
                  )}
                  <VStack gap={3}>
                    <VStack gap={0}>
                      <Text weight="semibold">Color mode</Text>
                      <Text type="supporting" color="secondary">
                        System follows your device preference and updates automatically.
                      </Text>
                    </VStack>
                    <SegmentedControl
                      label="Color mode"
                      layout="fill"
                      value={mode}
                      onChange={value => setMode(value as ThemeMode)}>
                      <SegmentedControlItem value="dark" label="Dark" icon={<HStack className="atf-seg-icon"><Moon size={15} /></HStack>} />
                      <SegmentedControlItem value="light" label="Light" icon={<HStack className="atf-seg-icon"><Sun size={15} /></HStack>} />
                      <SegmentedControlItem value="system" label="System" icon={<HStack className="atf-seg-icon"><Monitor size={15} /></HStack>} />
                    </SegmentedControl>
                  </VStack>
                  <HStack gap={2} vAlign="center" className="atf-settings-note">
                    <Info size={15} />
                    <Text type="supporting" color="secondary">
                      The accent stays lime in dark mode and deep green in light mode so text
                      remains readable. This choice stays on this device.
                    </Text>
                  </HStack>
                </VStack>
              </Card>
            ) : null}

            {active === 'account' ? (
              <VStack gap={4}>
                <Card padding={6}>
                  <VStack gap={4}>
                    {sectionHeader(
                      'ACCOUNT',
                      'Account & security',
                      'Your sign-in details and password.',
                    )}
                    <VStack gap={0}>
                      <Text type="supporting" color="secondary">Display name</Text>
                      <Text weight="medium">{profile?.name ?? user?.name ?? '—'}</Text>
                      <Link href="/profile">
                        <HStack gap={1} vAlign="center">
                          <Text type="supporting">Edit your profile</Text>
                          <Icon icon={ArrowUpRight} size="xsm" />
                        </HStack>
                      </Link>
                    </VStack>
                    <VStack gap={0}>
                      <Text type="supporting" color="secondary">Email address</Text>
                      <Text weight="medium">{user?.email ?? '—'}</Text>
                      <Text type="supporting" color="secondary">
                        Email is managed by Supabase Auth and cannot be changed here.
                      </Text>
                    </VStack>
                  </VStack>
                </Card>

                <Card padding={6}>
                  <VStack gap={4}>
                    <Heading level={3}>Change password</Heading>
                    {passwordError ? (
                      <Banner status="error" title="Password not changed" description={passwordError} isDismissable onDismiss={() => setPasswordError(null)} />
                    ) : null}
                    {passwordSaved ? (
                      <Banner status="success" title="Password updated" description="You can sign in with your new password." />
                    ) : null}
                    <VStack gap={3}>
                      <PasswordField
                        label="New password"
                        value={newPassword}
                        onChange={value => {
                          setNewPassword(value);
                          setPasswordSaved(false);
                          setPasswordError(null);
                        }}
                        placeholder="At least 6 characters and one number"
                        autoComplete="new-password"
                        status={
                          attempted && passwordIssues(newPassword).length
                            ? {type: 'error', message: 'Use 6+ characters and one number.'}
                            : undefined
                        }
                      />
                      <PasswordField
                        label="Confirm new password"
                        value={confirmPassword}
                        onChange={value => {
                          setConfirmPassword(value);
                          setPasswordSaved(false);
                        }}
                        placeholder="Repeat your new password"
                        autoComplete="new-password"
                        status={mismatch ? {type: 'error', message: 'Passwords do not match.'} : undefined}
                      />
                      <HStack gap={3} wrap="wrap">
                        {requirement(requirements.length, '6+ characters')}
                        {requirement(requirements.number, 'One number')}
                      </HStack>
                    </VStack>
                    <HStack justify="end">
                      <Button label="Update password" variant="primary" isLoading={isChanging} onClick={() => void submitPassword()} />
                    </HStack>
                  </VStack>
                </Card>

                <Card padding={6}>
                  <VStack gap={3}>
                    <Heading level={3}>Session</Heading>
                    <HStack hAlign="between" vAlign="center" gap={3} wrap="wrap">
                      <VStack gap={0}>
                        <Text weight="medium">Sign out</Text>
                        <Text type="supporting" color="secondary">End your session on this device.</Text>
                      </VStack>
                      <Button label="Sign out" variant="secondary" icon={<LogOut size={16} />} onClick={signOutNow} />
                    </HStack>
                  </VStack>
                </Card>
              </VStack>
            ) : null}
          </VStack>
        </HStack>
      </VStack>
    </AppLayout>
  );
}

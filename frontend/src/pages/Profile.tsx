import {Avatar} from '@astryxdesign/core/Avatar';
import {Banner} from '@astryxdesign/core/Banner';
import {BreadcrumbItem, Breadcrumbs} from '@astryxdesign/core/Breadcrumbs';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Heading} from '@astryxdesign/core/Heading';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {CalendarDays, Mail, Pencil, UserRound} from 'lucide-react';
import {useMemo, useState, type ReactNode} from 'react';
import {AppLayout} from '../components/layout/AppLayout';
import {PageState} from '../components/ui/WorkspaceStatus';
import {useProfile} from '../modules/profile/context';
import {useSession} from '../modules/session/context';

export default function Profile() {
  const {user} = useSession();
  const {status, data, error, refresh, updateName} = useProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const joined = useMemo(() => data
    ? new Intl.DateTimeFormat(undefined, {day: 'numeric', month: 'long', year: 'numeric'})
      .format(new Date(data.createdAt))
    : '', [data]);

  const startEditing = () => {
    setName(data?.name ?? '');
    setAttempted(false);
    setSaveError(null);
    setSaved(false);
    setIsEditing(true);
  };

  const save = async () => {
    setAttempted(true);
    setSaveError(null);
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 100 || isSaving) return;
    setIsSaving(true);
    const result = await updateName(trimmed);
    setIsSaving(false);
    if (!result.ok) {
      setSaveError(result.error);
      return;
    }
    setIsEditing(false);
    setSaved(true);
  };

  const state = (content: ReactNode) => (
    <AppLayout>
      <PageState>{content}</PageState>
    </AppLayout>
  );

  if (status === 'loading') {
    return state(
      <Card padding={6} width="100%">
        <Text type="body" color="secondary">Loading your profile…</Text>
      </Card>,
    );
  }

  if (status === 'error') {
    return state(
      <Banner
        status="error"
        title="Could not load your profile"
        description={error ?? 'Unknown error'}
        endContent={<Button label="Retry" variant="secondary" size="sm" onClick={() => void refresh()} />}
      />,
    );
  }

  if (status === 'empty' || !data) {
    return state(
      <Card padding={8} width="100%">
        <EmptyState
          title="No profile record"
          description="Your account is signed in, but no matching profile was found. Try again or sign back in."
          icon={<UserRound size={24} />}
          actions={<Button label="Retry" variant="primary" onClick={() => void refresh()} />}
        />
      </Card>,
    );
  }

  const email = user?.email ?? 'Not available';
  const invalidName = attempted && (name.trim().length < 2 || name.trim().length > 100);
  const infoRow = (icon: ReactNode, label: string, value: string) => (
    <HStack gap={3} vAlign="center" className="atf-info-row">
      <VStack className="atf-info-icon" hAlign="center" vAlign="center">{icon}</VStack>
      <VStack gap={0}>
        <Text type="supporting" color="secondary">{label}</Text>
        <Text weight="medium">{value}</Text>
      </VStack>
    </HStack>
  );

  return (
    <AppLayout>
      <VStack gap={5} className="atf-page atf-profile-page">
        <Breadcrumbs variant="supporting">
          <BreadcrumbItem href="/">Dashboard</BreadcrumbItem>
          <BreadcrumbItem isCurrent>Profile</BreadcrumbItem>
        </Breadcrumbs>

        <VStack gap={1}>
          <HStack className="atf-eyebrow">
            <Text type="supporting" weight="semibold">ACCOUNT</Text>
          </HStack>
          <Heading level={1} accessibilityLevel={1}>Your profile</Heading>
          <Text type="body" color="secondary">The details attached to your To Do List account.</Text>
        </VStack>

        <VStack className="atf-profile-overview" gap={0}>
          <Card padding={6}>
            <HStack gap={5} vAlign="center" wrap="wrap" className="atf-profile-header">
              <Avatar name={data.name} size={64} />
              <VStack gap={1} className="atf-profile-identity">
                <Heading level={2}>{data.name}</Heading>
                <Text type="body" color="secondary">{email}</Text>
                <HStack gap={2} vAlign="center">
                  <CalendarDays size={15} />
                  <Text type="supporting" color="secondary">{`Joined ${joined}`}</Text>
                </HStack>
              </VStack>
              {!isEditing ? (
                <Button label="Edit profile" variant="secondary" icon={<Pencil size={16} />} onClick={startEditing} />
              ) : null}
            </HStack>
          </Card>
        </VStack>

        <VStack className="atf-profile-panel" gap={0}>
          <Card padding={6}>
            {saved ? (
              <Banner
                status="success"
                title="Profile updated"
                description="Your name was saved to your profile."
                isDismissable
                onDismiss={() => setSaved(false)}
              />
            ) : null}
            {isEditing ? (
              <VStack gap={5}>
                <VStack gap={1}>
                  <Heading level={3}>Edit personal information</Heading>
                  <Text type="supporting" color="secondary">
                    Only your display name is stored. Your email is managed by Supabase Auth.
                  </Text>
                </VStack>
                {saveError ? (
                  <Banner status="error" title="Could not save your profile" description={saveError} />
                ) : null}
                <VStack gap={4}>
                  <TextInput
                    label="Full name"
                    value={name}
                    onChange={value => {
                      setName(value);
                      setSaveError(null);
                    }}
                    width="100%"
                    status={invalidName
                      ? {type: 'error', message: 'Enter a name between 2 and 100 characters.'}
                      : undefined}
                  />
                  <TextInput
                    label="Email address"
                    value={email}
                    isReadOnly
                    width="100%"
                    description="Changing your name does not change your sign-in email."
                  />
                </VStack>
                <HStack justify="end" gap={2} wrap="wrap">
                  <Button label="Cancel" variant="ghost" onClick={() => {
                    setIsEditing(false);
                    setSaveError(null);
                  }} />
                  <Button label="Save changes" variant="primary" isLoading={isSaving} onClick={() => void save()} />
                </HStack>
              </VStack>
            ) : (
              <VStack gap={4}>
                <Heading level={3}>Personal information</Heading>
                {infoRow(<UserRound size={18} />, 'Full name', data.name)}
                {infoRow(<Mail size={18} />, 'Email address', email)}
                {infoRow(<CalendarDays size={18} />, 'Joined', joined)}
              </VStack>
            )}
          </Card>
        </VStack>
      </VStack>
    </AppLayout>
  );
}

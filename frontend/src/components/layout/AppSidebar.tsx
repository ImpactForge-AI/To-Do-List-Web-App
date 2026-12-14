import {Avatar} from '@astryxdesign/core/Avatar';
import {Banner} from '@astryxdesign/core/Banner';
import {Divider} from '@astryxdesign/core/Divider';
import {DropdownMenu} from '@astryxdesign/core/DropdownMenu';
import {Icon} from '@astryxdesign/core/Icon';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Text} from '@astryxdesign/core/Text';
import {
  SideNav,
  SideNavHeading,
  SideNavItem,
  SideNavSection,
} from '@astryxdesign/core/SideNav';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Plus,
  Settings2,
  SunMedium,
  UserRound,
} from 'lucide-react';
import type {MouseEvent as ReactMouseEvent} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import {iconFor, toneFor} from '../../modules/format';
import {useProfile} from '../../modules/profile/context';
import {useSession} from '../../modules/session/context';
import {taskCounts} from '../../modules/workspace/selectors';
import {useWorkspace} from '../../modules/workspace/context';
import {CreateListDialog} from '../lists/CreateListDialog';

export function AppSidebar() {
  const {user, signOut} = useSession();
  const {data: profile} = useProfile();
  const displayName = profile?.name ?? user?.name ?? 'Your account';
  const {status, data, error, moveList} = useWorkspace();
  const location = useLocation();
  const navigate = useNavigate();
  const lists = [...(data?.lists ?? [])].sort((a, b) => a.position - b.position);
  const counts = taskCounts(data?.tasks ?? []);

  const reorder = (id: string, toIndex: number) => (event: ReactMouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    void moveList(id, toIndex);
  };

  return (
    <SideNav
      header={
        <SideNavHeading
          heading="Your workspace"
          icon={<LayoutDashboard size={18} />}
          headingHref="/"
        />
      }
      topContent={error ? (
        <Banner status="error" title="Workspace problem" description={error} />
      ) : undefined}
      footer={
        <VStack className="atf-sidebar-profile" gap={2} padding={3}>
          <HStack gap={3} vAlign="center">
            <Avatar name={displayName} size={36} />
            <VStack gap={0} className="atf-sidebar-profile-copy">
              <Text weight="semibold" size="sm">{displayName}</Text>
              <Text type="supporting" color="secondary">Personal workspace</Text>
            </VStack>
            <DropdownMenu
              hasChevron={false}
              menuWidth={200}
              placement="above"
              renderTrigger={props => (
                <IconButton
                  label="Account options"
                  variant="ghost"
                  size="sm"
                  icon={<MoreHorizontal size={16} />}
                  {...props}
                />
              )}
              items={[
                {label: 'Profile', icon: <UserRound size={16} />, onClick: () => navigate('/profile')},
                {label: 'Settings', icon: <Settings2 size={16} />, onClick: () => navigate('/settings')},
                {type: 'divider'},
                {
                  label: 'Sign out',
                  icon: <LogOut size={16} />,
                  variant: 'destructive',
                  onClick: () => {
                    void signOut().then(() => navigate('/login', {replace: true}));
                  },
                },
              ]}
            />
          </HStack>
        </VStack>
      }>
      <SideNavSection title="Workspace" isHeaderHidden>
        <SideNavItem
          label="Dashboard"
          icon={<LayoutDashboard size={18} />}
          href="/"
          isSelected={location.pathname === '/'}
        />
        <SideNavItem
          label="Today"
          icon={<SunMedium size={18} />}
          href="/today"
          isSelected={location.pathname === '/today'}
          endContent={<Text type="supporting" color="secondary">{String(counts.dueToday)}</Text>}
        />
        <SideNavItem
          label="Upcoming"
          icon={<CalendarDays size={18} />}
          href="/upcoming"
          isSelected={location.pathname === '/upcoming'}
          endContent={<Text type="supporting" color="secondary">{String(counts.upcoming)}</Text>}
        />
      </SideNavSection>
      <Divider />
      <SideNavSection
        title="Your lists"
        endContent={status === 'ready' && lists.length > 0 ? (
          <CreateListDialog
            trigger={open => (
              <IconButton
                label="Create a new list"
                icon={<Plus size={16} />}
                size="sm"
                variant="ghost"
                tooltip="New list"
                onClick={open}
              />
            )}
          />
        ) : undefined}>
        {lists.map((list, index) => (
          <SideNavItem
            key={list.id}
            label={list.name}
            href={`/lists/${list.id}`}
            isSelected={location.pathname === `/lists/${list.id}`}
            icon={
              <Icon
                icon={iconFor(list.id)}
                size="sm"
                color="inherit"
                className={`atf-list-icon atf-tone-${toneFor(list.id)}`}
              />
            }
            endContent={
              <Text type="supporting" color="secondary">
                {String(data?.tasks.filter(task => task.listId === list.id).length ?? 0)}
              </Text>
            }
            actions={
              <HStack gap={0}>
                <IconButton
                  label={`Move ${list.name} up`}
                  icon={<ArrowUp size={14} />}
                  variant="ghost"
                  size="sm"
                  tooltip="Move up"
                  isDisabled={index === 0}
                  onClick={reorder(list.id, index - 1)}
                />
                <IconButton
                  label={`Move ${list.name} down`}
                  icon={<ArrowDown size={14} />}
                  variant="ghost"
                  size="sm"
                  tooltip="Move down"
                  isDisabled={index === lists.length - 1}
                  onClick={reorder(list.id, index + 1)}
                />
              </HStack>
            }
          />
        ))}
      </SideNavSection>
    </SideNav>
  );
}

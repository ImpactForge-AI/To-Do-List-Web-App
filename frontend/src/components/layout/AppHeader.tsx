import {Avatar} from '@astryxdesign/core/Avatar';
import {DropdownMenu} from '@astryxdesign/core/DropdownMenu';
import {IconButton} from '@astryxdesign/core/IconButton';
import {HStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {TopNav} from '@astryxdesign/core/TopNav';
import {LogOut, UserRound} from 'lucide-react';
import {useNavigate} from 'react-router-dom';
import {useSession} from '../../modules/session/context';
import {BrandGlyph} from '../ui/Brand';

export function AppHeader() {
  const {user, signOut} = useSession();
  const navigate = useNavigate();

  return (
    <TopNav
      heading={
        <HStack gap={3} vAlign="center" className="atf-header-brand">
          <BrandGlyph />
          <HStack className="atf-header-brand-name">
            <Text weight="bold" size="lg">To Do List</Text>
          </HStack>
          <HStack className="atf-header-brand-short">
            <Text weight="bold" size="lg">To Do</Text>
          </HStack>
        </HStack>
      }
      endContent={
        <HStack gap={2} vAlign="center" className="atf-header-actions">
          <DropdownMenu
            hasChevron={false}
            menuWidth={220}
            renderTrigger={props => (
              <IconButton
                label="Account menu"
                variant="ghost"
                size="sm"
                icon={<Avatar name={user?.name ?? 'User'} size={28} />}
                {...props}
              />
            )}
            items={[
              {
                label: user?.name ?? 'Your account',
                description: user?.email ?? '',
                icon: <UserRound size={16} />,
                isDisabled: true,
              },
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
      }
    />
  );
}

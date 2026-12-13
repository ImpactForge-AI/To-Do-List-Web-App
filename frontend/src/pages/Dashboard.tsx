import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Divider} from '@astryxdesign/core/Divider';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Icon} from '@astryxdesign/core/Icon';
import {Link} from '@astryxdesign/core/Link';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {
  CalendarClock,
  CalendarDays,
  CheckCheck,
  CircleAlert,
  Layers3,
  ListTodo,
  Plus,
  Sparkles,
} from 'lucide-react';
import {useState} from 'react';
import {AppLayout} from '../components/layout/AppLayout';
import {CreateListDialog} from '../components/lists/CreateListDialog';
import {ListCard} from '../components/lists/ListCard';
import {TaskComposer} from '../components/tasks/TaskComposer';
import {TaskRow} from '../components/tasks/TaskRow';
import {PageState, WorkspaceError, WorkspaceLoading} from '../components/ui/WorkspaceStatus';
import {useProfile} from '../modules/profile/context';
import {useSession} from '../modules/session/context';
import {useWorkspace} from '../modules/workspace/context';
import {filterTasks, taskCounts} from '../modules/workspace/selectors';

export default function Dashboard() {
  const {user} = useSession();
  const {status: profileStatus, data: profile} = useProfile();
  const {status, data, error, refresh} = useWorkspace();
  const firstName = (profile?.name ?? user?.name ?? 'there').split(' ')[0];
  const [now] = useState(() => new Date());
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: 'long', day: 'numeric', month: 'long',
  }).format(now);

  if (profileStatus === 'loading' || status !== 'ready' || !data) {
    return (
      <AppLayout>
        <PageState>
          {status === 'error' ? (
            <WorkspaceError error={error ?? 'Unknown error'} onRetry={() => void refresh()} />
          ) : (
            <WorkspaceLoading />
          )}
        </PageState>
      </AppLayout>
    );
  }

  const counts = taskCounts(data.tasks);
  const lists = [...data.lists].sort((a, b) => a.position - b.position);
  const upcoming = [...filterTasks(data.tasks, 'today'), ...filterTasks(data.tasks, 'upcoming')]
    .sort((a, b) => (a.dueAt ?? '').localeCompare(b.dueAt ?? ''))
    .slice(0, 4);

  const stats = [
    {label: 'Total tasks', value: counts.total, note: 'Across all lists', icon: ListTodo, tone: 'lime'},
    {label: 'Active', value: counts.active, note: 'Still to do', icon: Sparkles, tone: 'sky'},
    {label: 'Completed', value: counts.completed, note: 'Nice work so far', icon: CheckCheck, tone: 'amber'},
    {label: 'Overdue', value: counts.overdue, note: 'Need your attention', icon: CircleAlert, tone: 'violet'},
  ];

  return (
    <AppLayout>
      <VStack gap={5} className="atf-page">
        <HStack hAlign="between" vAlign="center" gap={3} wrap="wrap" className="atf-welcome">
          <VStack gap={1} className="atf-header-copy">
            <HStack className="atf-date-pill" gap={1} vAlign="center">
              <Icon icon={CalendarDays} size="xsm" color="accent" />
              <HStack className="atf-date-text">
                <Text type="supporting" color="secondary">{today}</Text>
              </HStack>
            </HStack>
            <HStack gap={2} vAlign="center" className="atf-greeting">
              <Heading level={1} accessibilityLevel={1}>{greeting}, {firstName}</Heading>
              <Icon icon={Sparkles} size="md" color="accent" className="atf-greeting-spark" />
            </HStack>
            <Text type="body" color="secondary">A clear view of what matters today.</Text>
          </VStack>
          <CreateListDialog
            trigger={open => (
              <Button label="New list" variant="primary" icon={<Plus size={16} />} onClick={open} />
            )}
          />
        </HStack>

        <VStack gap={3} className="atf-stats-wrap">
          <HStack className="atf-eyebrow">
            <Text type="supporting" weight="semibold">OVERVIEW</Text>
          </HStack>
          <Grid columns={{minWidth: 130, max: 4, repeat: 'fit'}} gap={3}>
            {stats.map(stat => (
              <VStack key={stat.label} className="atf-stat-card" gap={0} role="group">
                <Card padding={4}>
                  <VStack gap={3} className="atf-stat-content">
                    <VStack className={`atf-stat-icon atf-tone-${stat.tone}`} hAlign="center" vAlign="center">
                      <Icon icon={stat.icon} size="sm" color="inherit" />
                    </VStack>
                    <VStack gap={0}>
                      <Heading level={2}>{String(stat.value)}</Heading>
                      <Text type="supporting" color="secondary">{stat.label}</Text>
                      <HStack className="atf-stat-note">
                        <Text type="supporting" color="secondary">{stat.note}</Text>
                      </HStack>
                    </VStack>
                  </VStack>
                </Card>
              </VStack>
            ))}
          </Grid>
        </VStack>

        <Divider />

        <VStack gap={4}>
          <HStack hAlign="between" vAlign="center">
            <VStack gap={0}>
              <HStack className="atf-eyebrow">
                <Text type="supporting" weight="semibold">YOUR SPACE</Text>
              </HStack>
              <Heading level={2}>Your lists</Heading>
            </VStack>
            <Link href="/today">
              <HStack gap={1} vAlign="center">
                <Text type="supporting">See today</Text>
                <Icon icon={CalendarClock} size="xsm" />
              </HStack>
            </Link>
          </HStack>
          {lists.length ? (
            <Grid columns={{minWidth: 250, max: 4, repeat: 'fit'}} gap={4}>
              {lists.map(list => (
                <ListCard key={list.id} list={list} tasks={data.tasks} />
              ))}
            </Grid>
          ) : (
            <Card padding={8} width="100%">
              <EmptyState
                title="No lists yet"
                description="Create your first list to start capturing tasks."
                icon={<Layers3 size={24} />}
                actions={
                  <CreateListDialog
                    trigger={open => <Button label="Create a list" variant="primary" onClick={open} />}
                  />
                }
              />
            </Card>
          )}
        </VStack>

        {lists.length ? (
          <VStack gap={3}>
            <HStack className="atf-eyebrow">
              <Text type="supporting" weight="semibold">QUICK ADD</Text>
            </HStack>
            <Text type="supporting" color="secondary">
              Adds a task to {lists[0].name}.
            </Text>
            <TaskComposer listId={lists[0].id} />
          </VStack>
        ) : null}

        <Divider />

        <VStack gap={4}>
          <HStack hAlign="between" vAlign="center">
            <VStack gap={0}>
              <HStack className="atf-eyebrow">
                <Text type="supporting" weight="semibold">FOCUS</Text>
              </HStack>
              <Heading level={2}>Up next</Heading>
            </VStack>
            <Link href="/upcoming"><Text type="supporting">View all</Text></Link>
          </HStack>
          <VStack className="atf-upcoming-card" gap={0}>
            <Card padding={2}>
              <VStack gap={0}>
                {upcoming.length ? (
                  upcoming.map(task => <TaskRow key={task.id} task={task} />)
                ) : (
                  <VStack gap={1} padding={5} hAlign="center">
                    <Text weight="semibold">You’re all caught up</Text>
                    <Text type="supporting" color="secondary">No tasks are due right now.</Text>
                  </VStack>
                )}
              </VStack>
            </Card>
          </VStack>
        </VStack>
      </VStack>
    </AppLayout>
  );
}

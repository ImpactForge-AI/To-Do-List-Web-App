import {BreadcrumbItem, Breadcrumbs} from '@astryxdesign/core/Breadcrumbs';
import {Card} from '@astryxdesign/core/Card';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Icon} from '@astryxdesign/core/Icon';
import {Link} from '@astryxdesign/core/Link';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {ArrowUpRight, CalendarDays, CheckCheck, Layers3, ListTodo, SunMedium} from 'lucide-react';
import {useState} from 'react';
import {AppLayout} from '../components/layout/AppLayout';
import {TaskRow} from '../components/tasks/TaskRow';
import {PageState, WorkspaceError, WorkspaceLoading} from '../components/ui/WorkspaceStatus';
import {iconFor, toneFor} from '../modules/format';
import {useWorkspace} from '../modules/workspace/context';
import {filterTasks} from '../modules/workspace/selectors';
import type {TaskFilter} from '../modules/workspace/types';

/** Today and Upcoming are views over the same task rows, never separate tables. */
export function TasksView({mode}: {mode: 'today' | 'upcoming'}) {
  const {status, data, error, refresh} = useWorkspace();
  const isToday = mode === 'today';
  const filter: TaskFilter = isToday ? 'today' : 'upcoming';
  const [now] = useState(() => new Date());

  if (status !== 'ready' || !data) {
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

  const lists = [...data.lists].sort((a, b) => a.position - b.position);
  const tasks = filterTasks(data.tasks, filter);
  const groups = lists
    .map(list => ({list, tasks: tasks.filter(task => task.listId === list.id)}))
    .filter(group => group.tasks.length > 0);
  const doneCount = tasks.filter(task => task.isCompleted).length;

  const stats = isToday
    ? [
        {label: 'On today’s list', value: tasks.length, note: 'Including done', icon: ListTodo, tone: 'lime'},
        {label: 'Still to do', value: tasks.length - doneCount, note: 'Need your attention', icon: SunMedium, tone: 'amber'},
        {label: 'Completed', value: doneCount, note: 'Already handled', icon: CheckCheck, tone: 'sky'},
      ]
    : [
        {label: 'Coming up', value: tasks.length, note: 'Not due today', icon: CalendarDays, tone: 'lime'},
        {label: 'Lists involved', value: groups.length, note: 'Across your workspace', icon: Layers3, tone: 'violet'},
      ];

  const label = isToday
    ? new Intl.DateTimeFormat(undefined, {day: 'numeric', month: 'long'}).format(now)
    : 'LOOKING AHEAD';

  return (
    <AppLayout>
      <VStack gap={6} className="atf-page">
        <Breadcrumbs variant="supporting">
          <BreadcrumbItem href="/">Dashboard</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{isToday ? 'Today' : 'Upcoming'}</BreadcrumbItem>
        </Breadcrumbs>

        <HStack hAlign="between" vAlign="center" gap={4} wrap="wrap" className="atf-view-header">
          <VStack gap={1} className="atf-header-copy">
            <HStack className="atf-date-pill" gap={1} vAlign="center">
              <Icon icon={isToday ? SunMedium : CalendarDays} size="xsm" color="accent" />
              <HStack className="atf-date-text atf-eyebrow">
                <Text type="supporting" weight="semibold">{label}</Text>
              </HStack>
            </HStack>
            <Heading level={1} accessibilityLevel={1}>{isToday ? 'Today' : 'Upcoming'}</Heading>
            <Text type="body" color="secondary">
              {isToday
                ? 'Everything due today, gathered from all of your lists.'
                : 'What is waiting just beyond today, in one calm place.'}
            </Text>
          </VStack>
          <Link href="/">
            <HStack gap={1} vAlign="center">
              <Text type="supporting">Back to dashboard</Text>
              <Icon icon={ArrowUpRight} size="xsm" />
            </HStack>
          </Link>
        </HStack>

        <VStack gap={3} className="atf-stats-wrap">
          <HStack className="atf-eyebrow">
            <Text type="supporting" weight="semibold">{isToday ? 'SNAPSHOT' : 'THE RUNWAY'}</Text>
          </HStack>
          <Grid columns={{minWidth: 130, max: 3, repeat: 'fit'}} gap={3}>
            {stats.map(stat => (
              <VStack key={stat.label} className="atf-stat-card" gap={0}>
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

        <VStack gap={4}>
          <HStack hAlign="between" vAlign="center">
            <HStack className="atf-eyebrow">
              <Text type="supporting" weight="semibold">BY LIST</Text>
            </HStack>
            <Text type="supporting" color="secondary">{`${tasks.length} tasks`}</Text>
          </HStack>
          {groups.length ? (
            groups.map(({list, tasks: groupTasks}) => (
              <VStack key={list.id} gap={3} className="atf-view-group">
                <HStack gap={3} vAlign="center">
                  <VStack
                    className={`atf-list-badge atf-tone-${toneFor(list.id)}`}
                    hAlign="center"
                    vAlign="center">
                    <Icon icon={iconFor(list.id)} size="sm" color="inherit" />
                  </VStack>
                  <VStack gap={0}>
                    <Text weight="semibold">{list.name}</Text>
                    <Text type="supporting" color="secondary">
                      {`${groupTasks.length} task${groupTasks.length === 1 ? '' : 's'}`}
                    </Text>
                  </VStack>
                </HStack>
                <VStack className="atf-task-list" gap={0}>
                  {groupTasks.map(task => <TaskRow key={task.id} task={task} />)}
                </VStack>
              </VStack>
            ))
          ) : (
            <Card padding={8} width="100%">
              <EmptyState
                title={isToday ? 'Today is clear' : 'Nothing on the horizon'}
                description={
                  isToday
                    ? 'No tasks are due today. Enjoy the breathing room.'
                    : 'No future-dated tasks right now. Add one from any list.'
                }
                icon={<CheckCheck size={24} />}
                actions={
                  <Link href="/"><Text weight="semibold">Go to dashboard</Text></Link>
                }
              />
            </Card>
          )}
        </VStack>
      </VStack>
    </AppLayout>
  );
}

export function Today() {
  return <TasksView mode="today" />;
}

export function Upcoming() {
  return <TasksView mode="upcoming" />;
}

import {Banner} from '@astryxdesign/core/Banner';
import {BreadcrumbItem, Breadcrumbs} from '@astryxdesign/core/Breadcrumbs';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {DropdownMenu} from '@astryxdesign/core/DropdownMenu';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Heading} from '@astryxdesign/core/Heading';
import {Icon} from '@astryxdesign/core/Icon';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {TextArea} from '@astryxdesign/core/TextArea';
import {TextInput} from '@astryxdesign/core/TextInput';
import {CircleCheck, MoreHorizontal, Pencil, Trash} from 'lucide-react';
import {useState} from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {AppLayout} from '../components/layout/AppLayout';
import {TaskComposer} from '../components/tasks/TaskComposer';
import {TaskRow} from '../components/tasks/TaskRow';
import {ConfirmDialog} from '../components/ui/ConfirmDialog';
import {PageState, WorkspaceError, WorkspaceLoading} from '../components/ui/WorkspaceStatus';
import {iconFor, toneFor} from '../modules/format';
import {useWorkspace} from '../modules/workspace/context';
import {filterTasks, listProgress} from '../modules/workspace/selectors';
import type {TaskFilter} from '../modules/workspace/types';

const filters: {value: TaskFilter; label: string}[] = [
  {value: 'all', label: 'All'},
  {value: 'active', label: 'Active'},
  {value: 'completed', label: 'Completed'},
  {value: 'overdue', label: 'Overdue'},
];

export default function ListDetails() {
  const {listId} = useParams();
  const navigate = useNavigate();
  const {status, data, error, refresh, updateList, deleteList, moveTask} = useWorkspace();
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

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
  const list = lists.find(item => item.id === listId);
  if (!list) {
    return (
      <AppLayout>
        <PageState>
          <Card padding={8} width="100%">
            <EmptyState
              title="This list is gone"
              description="It may have been removed. Head back to your dashboard."
              icon={<Trash size={24} />}
              actions={<Button label="Back to dashboard" variant="primary" onClick={() => navigate('/')} />}
            />
          </Card>
        </PageState>
      </AppLayout>
    );
  }

  const tasks = data.tasks.filter(task => task.listId === list.id);
  const {completed, open, total, percent} = listProgress(data.tasks, list.id);
  const visible = filterTasks(tasks, filter);
  const orderedIds = [...tasks].sort((a, b) => a.position - b.position).map(task => task.id);

  const openEditor = () => {
    setName(list.name);
    setDescription(list.description ?? '');
    setAttempted(false);
    setActionError(null);
    setIsEditing(true);
  };

  const save = async () => {
    setAttempted(true);
    if (!name.trim() || isSaving) return;
    setIsSaving(true);
    const result = await updateList(list.id, {
      name: name.trim(),
      description: description.trim() || null,
    });
    setIsSaving(false);
    if (!result.ok) {
      setActionError(result.error);
      return;
    }
    setActionError(null);
    setIsEditing(false);
  };

  const remove = async () => {
    setIsSaving(true);
    const result = await deleteList(list.id);
    setIsSaving(false);
    if (!result.ok) {
      setActionError(result.error);
      return;
    }
    setIsDeleting(false);
    navigate('/', {replace: true});
  };

  return (
    <AppLayout>
      <VStack gap={5} className="atf-page">
        <Breadcrumbs variant="supporting">
          <BreadcrumbItem href="/">Dashboard</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{list.name}</BreadcrumbItem>
        </Breadcrumbs>

        <HStack hAlign="between" vAlign="center" gap={4} wrap="wrap" className="atf-list-header">
          <HStack gap={4} vAlign="center">
            <VStack className={`atf-list-hero-icon atf-tone-${toneFor(list.id)}`} hAlign="center" vAlign="center">
              <Icon icon={iconFor(list.id)} size="lg" color="inherit" />
            </VStack>
            <VStack gap={1}>
              <Heading level={1} accessibilityLevel={1}>{list.name}</Heading>
              <Text type="body" color="secondary">{list.description ?? 'No description yet'}</Text>
            </VStack>
          </HStack>
          <DropdownMenu
            hasChevron={false}
            menuWidth={210}
            button={{label: 'List options', variant: 'secondary', icon: <MoreHorizontal size={16} />}}
            items={[
              {label: 'Edit list', icon: <Pencil size={16} />, onClick: openEditor},
              {type: 'divider'},
              {
                label: 'Delete list',
                icon: <Trash size={16} />,
                variant: 'destructive',
                onClick: () => {
                  setActionError(null);
                  setIsDeleting(true);
                },
              },
            ]}
          />
        </HStack>

        <VStack className="atf-progress-panel" gap={0}>
          <Card padding={5}>
            <VStack gap={3}>
              <HStack hAlign="between" vAlign="center">
                <HStack gap={2} vAlign="center">
                  <Icon icon={CircleCheck} size="sm" color="accent" />
                  <Text weight="semibold">Progress</Text>
                </HStack>
                <Text type="supporting" color="secondary">{`${open} open · ${completed} of ${total} completed`}</Text>
              </HStack>
              <ProgressBar
                label="List completion"
                value={completed}
                max={Math.max(total, 1)}
                hasValueLabel
                formatValueLabel={() => `${percent}%`}
              />
            </VStack>
          </Card>
        </VStack>

        <TaskComposer listId={list.id} />

        <VStack gap={4}>
          <HStack hAlign="between" vAlign="center" gap={3} wrap="wrap">
            <Heading level={2}>Tasks</Heading>
            <SegmentedControl
              value={filter}
              onChange={value => setFilter(value as TaskFilter)}
              label="Filter tasks"
              size="sm">
              {filters.map(option => (
                <SegmentedControlItem key={option.value} value={option.value} label={option.label} />
              ))}
            </SegmentedControl>
          </HStack>
          <VStack className="atf-task-list" gap={0}>
            {visible.length ? (
              visible.map(task => {
                const position = orderedIds.indexOf(task.id);
                return (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onMoveUp={filter === 'all' && position > 0
                      ? () => void moveTask(list.id, task.id, position - 1)
                      : undefined}
                    onMoveDown={filter === 'all' && position < orderedIds.length - 1
                      ? () => void moveTask(list.id, task.id, position + 1)
                      : undefined}
                  />
                );
              })
            ) : (
              <VStack padding={6} hAlign="center" gap={1}>
                <Text weight="semibold">
                  {filter === 'all' ? 'Nothing left to do' : 'No tasks in this view'}
                </Text>
                <Text type="supporting" color="secondary">
                  {filter === 'all' ? 'Add a task above when you’re ready.' : 'Choose another filter to see more.'}
                </Text>
              </VStack>
            )}
          </VStack>
        </VStack>
      </VStack>

      <Dialog isOpen={isEditing} onOpenChange={open => (open ? setIsEditing(true) : setIsEditing(false))} width={440} padding={6}>
        <VStack gap={5}>
          <DialogHeader
            title="Edit list"
            subtitle="Update the name or description."
            onOpenChange={open => (open ? setIsEditing(true) : setIsEditing(false))}
          />
          {actionError ? <Banner status="error" title="Could not save the list" description={actionError} /> : null}
          <VStack gap={3}>
            <TextInput
              label="List name"
              value={name}
              onChange={value => {
                setName(value);
                setActionError(null);
              }}
              hasAutoFocus
              status={attempted && !name.trim() ? {type: 'error', message: 'Enter a name for this list.'} : undefined}
            />
            <TextArea
              label="Description"
              value={description}
              onChange={setDescription}
              placeholder="What is this list for?"
              isOptional
            />
          </VStack>
          <HStack justify="end" gap={2}>
            <Button label="Cancel" variant="ghost" onClick={() => setIsEditing(false)} />
            <Button
              label="Save changes"
              variant="primary"
              isLoading={isSaving}
              isDisabled={!name.trim()}
              onClick={() => void save()}
            />
          </HStack>
        </VStack>
      </Dialog>

      <ConfirmDialog
        isOpen={isDeleting}
        title={`Delete ${list.name}?`}
        description="The list and all of its tasks will be removed permanently."
        confirmLabel="Delete list"
        cancelLabel="Keep list"
        isLoading={isSaving}
        error={actionError}
        onConfirm={() => void remove()}
        onCancel={() => {
          setActionError(null);
          setIsDeleting(false);
        }}
      />
    </AppLayout>
  );
}

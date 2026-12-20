import type {ISODateString} from '@astryxdesign/core/Calendar';
import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput';
import {DateInput} from '@astryxdesign/core/DateInput';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {Icon} from '@astryxdesign/core/Icon';
import {IconButton} from '@astryxdesign/core/IconButton';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {TextArea} from '@astryxdesign/core/TextArea';
import {TextInput} from '@astryxdesign/core/TextInput';
import {ArrowDown, ArrowUp, CalendarDays, Pencil, Trash2} from 'lucide-react';
import {useState} from 'react';
import {dateFromDueAt, dueAtFromDate} from '../../modules/format';
import {useWorkspace} from '../../modules/workspace/context';
import {dueLabel} from '../../modules/workspace/selectors';
import type {Task} from '../../modules/workspace/types';
import {ConfirmDialog} from '../ui/ConfirmDialog';

export function TaskRow({
  task,
  onMoveUp,
  onMoveDown,
}: {
  task: Task;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}) {
  const {setTaskComplete, updateTask, deleteTask} = useWorkspace();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? '');
  const [due, setDue] = useState<ISODateString | undefined>(dateFromDueAt(task.dueAt));
  const [attempted, setAttempted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openEditor = () => {
    setTitle(task.title);
    setDescription(task.description ?? '');
    setDue(dateFromDueAt(task.dueAt));
    setAttempted(false);
    setError(null);
    setIsEditing(true);
  };

  const closeEditor = () => {
    setIsEditing(false);
    setError(null);
  };

  const save = async () => {
    setAttempted(true);
    if (!title.trim() || isSaving) return;
    setIsSaving(true);
    const result = await updateTask(task.id, {
      title: title.trim(),
      description: description.trim() || null,
      dueAt: dueAtFromDate(due),
    });
    setIsSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    closeEditor();
  };

  const remove = async () => {
    setIsSaving(true);
    const result = await deleteTask(task.id);
    setIsSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    setIsDeleting(false);
  };

  const toggle = async () => {
    setError(null);
    const result = await setTaskComplete(task.id, !task.isCompleted);
    if (!result.ok) setError(result.error);
  };

  return (
    <VStack gap={2}>
      {error && !isEditing && !isDeleting ? (
        <Banner
          status="error"
          title="Could not update the task"
          description={error}
          isDismissable
          onDismiss={() => setError(null)}
        />
      ) : null}
      <HStack
        gap={3}
        vAlign="center"
        padding={3}
        className={`atf-task-row${task.isCompleted ? ' atf-task-done' : ''}`}>
        <VStack className="atf-task-check" hAlign="center" vAlign="center">
          <CheckboxInput
            label={task.title}
            isLabelHidden
            value={task.isCompleted}
            onChange={() => void toggle()}
          />
        </VStack>
        <VStack gap={0} className="atf-task-copy">
          <Text weight="medium" color={task.isCompleted ? 'secondary' : 'primary'}>{task.title}</Text>
          {task.description ? (
            <Text type="supporting" color="secondary" maxLines={1}>{task.description}</Text>
          ) : null}
        </VStack>
        {task.dueAt ? (
          <HStack gap={1} vAlign="center" className="atf-task-due">
            <Icon icon={CalendarDays} size="xsm" color="secondary" />
            <Text type="supporting" color="secondary">{dueLabel(task.dueAt)}</Text>
          </HStack>
        ) : null}
        <HStack gap={1} className="atf-task-actions">
          {onMoveUp ? (
            <IconButton
              label={`Move ${task.title} up`}
              icon={<ArrowUp size={16} />}
              variant="ghost"
              size="sm"
              tooltip="Move up"
              onClick={onMoveUp}
            />
          ) : null}
          {onMoveDown ? (
            <IconButton
              label={`Move ${task.title} down`}
              icon={<ArrowDown size={16} />}
              variant="ghost"
              size="sm"
              tooltip="Move down"
              onClick={onMoveDown}
            />
          ) : null}
          <IconButton
            label={`Edit ${task.title}`}
            icon={<Pencil size={16} />}
            variant="ghost"
            size="sm"
            tooltip="Edit task"
            onClick={openEditor}
          />
          <IconButton
            label={`Delete ${task.title}`}
            icon={<Trash2 size={16} />}
            variant="ghost"
            size="sm"
            tooltip="Delete task"
            onClick={() => {
              setError(null);
              setIsDeleting(true);
            }}
          />
        </HStack>
      </HStack>

      <Dialog isOpen={isEditing} onOpenChange={open => (open ? setIsEditing(true) : closeEditor())} width={440} padding={6}>
        <VStack gap={5}>
          <DialogHeader
            title="Edit task"
            subtitle="Make the task clearer for your future self."
            onOpenChange={open => (open ? setIsEditing(true) : closeEditor())}
          />
          {error ? <Banner status="error" title="Could not save changes" description={error} /> : null}
          <VStack gap={3}>
            <TextInput
              label="Task"
              value={title}
              onChange={value => {
                setTitle(value);
                setError(null);
              }}
              onEnter={() => void save()}
              hasAutoFocus
              status={
                attempted && !title.trim()
                  ? {type: 'error', message: 'Enter a title for this task.'}
                  : undefined
              }
            />
            <TextArea
              label="Description"
              value={description}
              onChange={value => setDescription(value)}
              placeholder="Add any useful detail"
              isOptional
            />
            <DateInput
              label="Due date"
              value={due}
              onChange={setDue}
              hasClear
              isOptional
            />
          </VStack>
          <HStack justify="end" gap={2}>
            <Button label="Cancel" variant="ghost" onClick={closeEditor} />
            <Button
              label="Save changes"
              variant="primary"
              isLoading={isSaving}
              isDisabled={!title.trim()}
              onClick={() => void save()}
            />
          </HStack>
        </VStack>
      </Dialog>

      <ConfirmDialog
        isOpen={isDeleting}
        title={`Delete ${task.title}?`}
        description="This task will be removed permanently."
        confirmLabel="Delete task"
        isLoading={isSaving}
        error={error}
        onConfirm={() => void remove()}
        onCancel={() => {
          setError(null);
          setIsDeleting(false);
        }}
      />
    </VStack>
  );
}

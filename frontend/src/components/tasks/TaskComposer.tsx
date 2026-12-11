import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Plus} from 'lucide-react';
import {useState} from 'react';
import {useWorkspace} from '../../modules/workspace/context';
import {nextPosition} from '../../modules/workspace/ordering';

export function TaskComposer({listId}: {listId: string}) {
  const {data, createTask} = useWorkspace();
  const [title, setTitle] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!title.trim() || isSaving) return;
    setIsSaving(true);
    const position = nextPosition((data?.tasks ?? []).filter(task => task.listId === listId));
    const result = await createTask(listId, {
      title: title.trim(),
      description: null,
      dueAt: null,
      position,
    });
    setIsSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setTitle('');
    setError(null);
  };

  return (
    <VStack className="atf-task-composer" gap={2} padding={3}>
      {error ? (
        <Banner
          status="error"
          title="Could not add the task"
          description={error}
          isDismissable
          onDismiss={() => setError(null)}
        />
      ) : null}
      <HStack gap={3} vAlign="center">
        <VStack className="atf-composer-plus" hAlign="center" vAlign="center">
          <Plus size={18} />
        </VStack>
        <TextInput
          label="New task"
          isLabelHidden
          placeholder="Add a task and press Enter…"
          value={title}
          onChange={value => {
            setTitle(value);
            setError(null);
          }}
          onEnter={() => void submit()}
          width="100%"
        />
        <Button
          label="Add task"
          variant="primary"
          icon={<Plus size={16} />}
          isLoading={isSaving}
          isDisabled={!title.trim()}
          onClick={() => void submit()}
        />
      </HStack>
    </VStack>
  );
}

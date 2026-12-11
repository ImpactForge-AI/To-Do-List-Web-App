import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {TextInput} from '@astryxdesign/core/TextInput';
import {useState, type ReactNode} from 'react';
import {useNavigate} from 'react-router-dom';
import {useWorkspace} from '../../modules/workspace/context';

export function CreateListDialog({trigger}: {trigger: (open: () => void) => ReactNode}) {
  const {createList} = useWorkspace();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setIsOpen(false);
    setName('');
    setDescription('');
    setAttempted(false);
    setError(null);
  };

  const submit = async () => {
    setAttempted(true);
    if (!name.trim() || isSaving) return;
    setIsSaving(true);
    const result = await createList({
      name: name.trim(),
      description: description.trim() || null,
    });
    setIsSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    close();
    navigate(`/lists/${result.value.id}`);
  };

  return (
    <>
      {trigger(() => setIsOpen(true))}
      <Dialog
        isOpen={isOpen}
        onOpenChange={open => (open ? setIsOpen(true) : close())}
        width={440}
        padding={6}>
        <VStack gap={5}>
          <DialogHeader
            title="Create a new list"
            subtitle="Group the tasks that belong together."
            onOpenChange={close}
          />
          {error ? (
            <Banner status="error" title="Could not create the list" description={error} />
          ) : null}
          <VStack gap={3}>
            <TextInput
              label="List name"
              placeholder="e.g. Home renovation"
              value={name}
              onChange={value => {
                setName(value);
                setError(null);
              }}
              onEnter={() => void submit()}
              hasAutoFocus
              status={
                attempted && !name.trim()
                  ? {type: 'error', message: 'Enter a name for this list.'}
                  : undefined
              }
            />
            <TextInput
              label="Description"
              placeholder="What is this list for?"
              value={description}
              onChange={setDescription}
              onEnter={() => void submit()}
            />
          </VStack>
          <HStack justify="end" gap={2}>
            <Button label="Cancel" variant="ghost" onClick={close} />
            <Button
              label="Create list"
              variant="primary"
              isLoading={isSaving}
              isDisabled={!name.trim()}
              onClick={() => void submit()}
            />
          </HStack>
        </VStack>
      </Dialog>
    </>
  );
}

import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {HStack, VStack} from '@astryxdesign/core/Stack';

/** Required dialog: cancellation is explicit, so destructive actions are never accidental. */
export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  isLoading = false,
  error = null,
  onConfirm,
  onCancel,
}: {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  isLoading?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Dialog isOpen={isOpen} onOpenChange={open => !open && onCancel()} width={420} padding={6} purpose="required">
      <VStack gap={5}>
        <DialogHeader title={title} subtitle={description} onOpenChange={open => !open && onCancel()} />
        {error ? <Banner status="error" title="Could not complete that action" description={error} /> : null}
        <HStack justify="end" gap={2}>
          <Button label={cancelLabel} variant="ghost" onClick={onCancel} />
          <Button label={confirmLabel} variant="destructive" isLoading={isLoading} onClick={onConfirm} />
        </HStack>
      </VStack>
    </Dialog>
  );
}

import {useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {InputGroup} from '@astryxdesign/core/InputGroup';
import {VStack} from '@astryxdesign/core/Stack';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Eye, EyeOff} from 'lucide-react';

type FieldStatus = {type: 'error' | 'warning' | 'success'; message?: string};

/** TextInput with an attached, accessible visibility toggle. */
export function PasswordField({
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  status,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  status?: FieldStatus;
}) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <VStack width="100%" gap={0}>
    <InputGroup label={label} status={status}>
      <TextInput
        label={label}
        isLabelHidden
        type={isVisible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        width="100%"
      />
      <Button
        label={isVisible ? 'Hide password' : 'Show password'}
        icon={isVisible ? <EyeOff size={16} /> : <Eye size={16} />}
        isIconOnly
        variant="ghost"
        onClick={() => setIsVisible(visible => !visible)}
      />
    </InputGroup>
    </VStack>
  );
}

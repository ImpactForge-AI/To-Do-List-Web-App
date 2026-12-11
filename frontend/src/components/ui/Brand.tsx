import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Icon} from '@astryxdesign/core/Icon';
import {Text} from '@astryxdesign/core/Text';
import {ListChecks} from 'lucide-react';

export function BrandGlyph() {
  return (
    <VStack className="atf-brand-glyph" hAlign="center" vAlign="center">
      <Icon icon={ListChecks} size="sm" color="inherit" />
    </VStack>
  );
}

export function Brand({tagline = false}: {tagline?: boolean}) {
  return (
    <HStack gap={3} vAlign="center" className="atf-brand">
      <BrandGlyph />
      <VStack gap={0} className="atf-brand-copy">
        <HStack className="atf-brand-name">
          <Text weight="bold" size="lg">
            To Do List
          </Text>
        </HStack>
        {tagline ? (
          <Text type="supporting" color="secondary">
            A calmer way to get things done.
          </Text>
        ) : null}
      </VStack>
    </HStack>
  );
}

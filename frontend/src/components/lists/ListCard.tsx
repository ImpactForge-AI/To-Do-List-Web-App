import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {Heading} from '@astryxdesign/core/Heading';
import {Icon} from '@astryxdesign/core/Icon';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {iconFor, toneFor} from '../../modules/format';
import {listProgress} from '../../modules/workspace/selectors';
import type {List, Task} from '../../modules/workspace/types';

export function ListCard({list, tasks}: {list: List; tasks: Task[]}) {
  const {completed, total, percent} = listProgress(tasks, list.id);

  return (
    <VStack className="atf-list-card-shell" gap={0}>
      <ClickableCard label={`Open ${list.name} list`} href={`/lists/${list.id}`} padding={4}>
        <VStack gap={3} className="atf-list-card-content">
          <HStack gap={3} vAlign="center" className="atf-list-card-top">
            <VStack
              className={`atf-list-badge atf-tone-${toneFor(list.id)}`}
              hAlign="center"
              vAlign="center">
              <Icon icon={iconFor(list.id)} size="sm" color="inherit" />
            </VStack>
            <VStack gap={0} className="atf-list-card-copy">
              <Heading level={3}>{list.name}</Heading>
              <Text type="supporting" color="secondary" maxLines={2}>
                {list.description ?? 'No description yet'}
              </Text>
            </VStack>
            <HStack className="atf-list-count">
              <Text type="supporting" color="secondary">
                {`${completed}/${total}`}
              </Text>
            </HStack>
          </HStack>
          <HStack gap={3} vAlign="center" className="atf-list-progress-row">
            <HStack className="atf-list-progress-label">
              <Text type="supporting" color="secondary">Progress</Text>
            </HStack>
            <VStack className="atf-list-progress" gap={0}>
              <ProgressBar
                label={`${list.name} progress`}
                value={completed}
                max={Math.max(total, 1)}
                isLabelHidden
              />
            </VStack>
            <HStack className="atf-list-percent">
              <Text type="supporting" weight="semibold">{`${percent}%`}</Text>
            </HStack>
          </HStack>
        </VStack>
      </ClickableCard>
    </VStack>
  );
}

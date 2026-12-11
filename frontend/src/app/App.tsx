import {useEffect, useState} from 'react';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {Theme} from '@astryxdesign/core/theme';
import {Brand} from '../components/ui/Brand';
import {applyTheme, getThemeProps, resolveTheme} from '../modules/theme';

export default function App() {
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && 'matchMedia' in window
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true,
  );

  useEffect(() => {
    if (!('matchMedia' in window)) return;
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const update = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const slug = resolveTheme('system', systemDark);

  useEffect(() => {
    applyTheme(slug, slug === 'atf-forest-light', 'comfortable');
  }, [slug]);

  return (
    <Theme {...getThemeProps(slug)}>
      <VStack className="atf-app-frame" gap={0} minHeight="100dvh">
        <VStack
          className="atf-page"
          gap={4}
          padding={6}
          hAlign="center"
          vAlign="center">
          <Brand tagline />
          <Card padding={6}>
            <VStack gap={2}>
              <Heading level={1}>To Do List</Heading>
              <Text type="body" color="secondary">
                Design-system foundation. Dark is the default; the system
                preference selects the light theme.
              </Text>
            </VStack>
          </Card>
        </VStack>
      </VStack>
    </Theme>
  );
}

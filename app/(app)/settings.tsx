import type { ReactElement } from 'react';
import { Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '@/components/ui/ScreenContainer';

// Bare placeholder only — the Settings screen itself is out of scope here.
// This exists purely so the dashboard's Settings button has a route to open.
export default function SettingsRoute(): ReactElement {
  const { t } = useTranslation();
  return (
    <ScreenContainer centered>
      <Text>{t('dashboard.settingsPlaceholder.title')}</Text>
    </ScreenContainer>
  );
}

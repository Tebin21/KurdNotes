import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SegmentedToggle } from '@/components/ui/SegmentedToggle';
import { useTheme } from '@/providers/ThemeProvider';
import type { ThemeMode } from '@/types/theme';

export function ThemeModeControl(): ReactElement {
  const { t } = useTranslation();
  const { themeMode, setThemeMode } = useTheme();

  return (
    <SegmentedToggle<ThemeMode>
      value={themeMode}
      onChange={setThemeMode}
      options={[
        { value: 'light', icon: 'sun', accessibilityLabel: t('settings.appearance.light') },
        { value: 'dark', icon: 'moon', accessibilityLabel: t('settings.appearance.dark') },
        { value: 'system', icon: 'monitor', accessibilityLabel: t('settings.appearance.system') },
      ]}
    />
  );
}

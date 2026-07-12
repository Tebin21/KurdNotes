import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { IconButton } from '@/components/ui/IconButton';
import { useRTL } from '@/hooks/useRTL';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { mirrorTransform, rtlTextStyle } from '@/utils/rtl';
import { useTheme } from '@/providers/ThemeProvider';
import { useAnnotationStore } from '@/store/annotationStore';
import type { WorkspaceMode } from '@/features/pdfWorkspace/state/workspaceMode';

interface WorkspaceChromeProps {
  title: string;
  mode: WorkspaceMode;
  pageCount: number | null;
  onBack: () => void;
  onToggleMode: () => void;
}

/** Back + title + Read/Edit toggle. The one piece of chrome visible in both
 *  modes — Read mode's "no editing tools visible" requirement is satisfied by
 *  the floating toolbar not mounting at all, not by hiding this too, since a
 *  reading surface with no way back or into Edit mode would trap the user. */
export function WorkspaceChrome({
  title,
  mode,
  pageCount,
  onBack,
  onToggleMode,
}: WorkspaceChromeProps): ReactElement {
  const { t } = useTranslation();
  const isRTL = useRTL();
  const tokens = useResponsiveTokens();
  const { colors } = useTheme();
  const breakpoint = useBreakpoint();
  const toolbarPlacement = useAnnotationStore((state) => state.toolPreferences.toolbarPlacement);
  const setToolbarPlacement = useAnnotationStore((state) => state.setToolbarPlacement);

  const isTablet = breakpoint === 'tablet' || breakpoint === 'tabletLg' || breakpoint === 'desktop';
  const isDockedSide = toolbarPlacement === 'sideVertical';
  const showDockToggle = isTablet && mode === 'edit';

  return (
    <View
      style={[
        styles.header,
        { direction: isRTL ? 'rtl' : 'ltr', paddingHorizontal: tokens.spacing('md') },
      ]}
    >
      <View style={mirrorTransform(!isRTL)}>
        <IconButton
          name="chevron-right"
          variant="ghost"
          accessibilityLabel={t('pdfWorkspace.backAccessibilityLabel')}
          onPress={onBack}
        />
      </View>
      <View
        style={styles.titleBlock}
        accessible
        accessibilityLabel={
          pageCount !== null
            ? `${title}, ${t('pdfWorkspace.pageCount', { count: pageCount })}`
            : title
        }
      >
        <Text
          numberOfLines={1}
          style={[
            styles.title,
            {
              color: colors.textPrimary,
              fontSize: tokens.fontSize('bodySmall'),
              marginHorizontal: tokens.spacing('sm'),
              ...rtlTextStyle(isRTL),
            },
          ]}
        >
          {title}
        </Text>
        {pageCount !== null ? (
          <Text
            style={[
              styles.pageCount,
              {
                color: colors.textSecondary,
                fontSize: tokens.fontSize('caption'),
                marginHorizontal: tokens.spacing('sm'),
                ...rtlTextStyle(isRTL),
              },
            ]}
          >
            {t('pdfWorkspace.pageCount', { count: pageCount })}
          </Text>
        ) : null}
      </View>
      {showDockToggle ? (
        <IconButton
          name={isDockedSide ? 'dock-side' : 'dock-bottom'}
          variant="ghost"
          accessibilityLabel={t('pdfWorkspace.toggleToolbarDock')}
          onPress={() => setToolbarPlacement(isDockedSide ? 'bottomHorizontal' : 'sideVertical')}
        />
      ) : null}
      <IconButton
        name={mode === 'read' ? 'pencil' : 'book-open'}
        variant="ghost"
        accessibilityLabel={
          mode === 'read' ? t('pdfWorkspace.enterEditMode') : t('pdfWorkspace.enterReadMode')
        }
        onPress={onToggleMode}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleBlock: {
    flex: 1,
  },
  title: {},
  pageCount: {},
});

import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { radius } from '@/theme/radius';
import { typography, resolveDynamicFontFamily } from '@/theme/typography';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useRTL } from '@/hooks/useRTL';
import { rtlTextStyle } from '@/utils/rtl';
import { useTheme } from '@/providers/ThemeProvider';
import type {
  SearchResultFile,
  SearchResultFolder,
} from '@/features/dashboard/hooks/useLibrarySearch';

interface SearchResultsListProps {
  query: string;
  folders: SearchResultFolder[];
  files: SearchResultFile[];
  onOpenFolder: (folderId: string) => void;
  onOpenFile: (file: SearchResultFile['file']) => void;
}

export function SearchResultsList({
  query,
  folders,
  files,
  onOpenFolder,
  onOpenFile,
}: SearchResultsListProps): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken } = useTheme();
  const tokens = useResponsiveTokens();
  const isRTL = useRTL();

  const iconWrapSize = Math.round(36 * tokens.scale);

  if (folders.length === 0 && files.length === 0) {
    return (
      <View style={[styles.empty, { paddingVertical: tokens.spacing('xxl') }]}>
        <Text
          style={[
            styles.emptyLabel,
            { color: colors.textSecondary, fontFamily: fontFamilyForToken('body'), ...rtlTextStyle(isRTL) },
          ]}
        >
          {t('dashboard.search.noResults', { query })}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.list, { marginTop: tokens.spacing('md') }]}>
      {folders.map(({ folder, pathLabel }) => (
        <PressableScale
          key={folder.id}
          onPress={() => onOpenFolder(folder.id)}
          accessibilityLabel={folder.name}
          style={[
            styles.row,
            {
              direction: isRTL ? 'rtl' : 'ltr',
              gap: tokens.spacing('sm'),
              paddingVertical: tokens.spacing('sm'),
            },
          ]}
        >
          <View
            style={[
              styles.iconWrap,
              { width: iconWrapSize, height: iconWrapSize, backgroundColor: colors.surface },
            ]}
          >
            <Icon name="folder" size={20} color={colors.primary} />
          </View>
          <View style={styles.textBlock}>
            <Text
              style={[
                styles.name,
                {
                  color: colors.textPrimary,
                  fontFamily: resolveDynamicFontFamily(folder.name, 'regular'),
                  ...rtlTextStyle(isRTL),
                },
              ]}
              numberOfLines={1}
            >
              {folder.name}
            </Text>
            {pathLabel ? (
              <Text
                style={[
                  styles.path,
                  {
                    color: colors.textSecondary,
                    fontFamily: resolveDynamicFontFamily(pathLabel, 'medium'),
                    ...rtlTextStyle(isRTL),
                  },
                ]}
                numberOfLines={1}
              >
                {t('dashboard.search.resultsIn', { path: pathLabel })}
              </Text>
            ) : null}
          </View>
        </PressableScale>
      ))}
      {files.map(({ file, pathLabel }) => (
        <PressableScale
          key={file.id}
          onPress={() => onOpenFile(file)}
          accessibilityLabel={file.name}
          style={[
            styles.row,
            {
              direction: isRTL ? 'rtl' : 'ltr',
              gap: tokens.spacing('sm'),
              paddingVertical: tokens.spacing('sm'),
            },
          ]}
        >
          <View
            style={[
              styles.iconWrap,
              { width: iconWrapSize, height: iconWrapSize, backgroundColor: colors.surface },
            ]}
          >
            <Icon name="pdf-file" size={20} color={colors.danger} />
          </View>
          <View style={styles.textBlock}>
            <Text
              style={[
                styles.name,
                {
                  color: colors.textPrimary,
                  fontFamily: resolveDynamicFontFamily(file.name, 'regular'),
                  ...rtlTextStyle(isRTL),
                },
              ]}
              numberOfLines={1}
            >
              {file.name}
            </Text>
            {pathLabel ? (
              <Text
                style={[
                  styles.path,
                  {
                    color: colors.textSecondary,
                    fontFamily: resolveDynamicFontFamily(pathLabel, 'medium'),
                    ...rtlTextStyle(isRTL),
                  },
                ]}
                numberOfLines={1}
              >
                {t('dashboard.search.resultsIn', { path: pathLabel })}
              </Text>
            ) : null}
          </View>
        </PressableScale>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrap: {
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    flex: 1,
  },
  name: {
    ...typography.body,
  },
  path: {
    ...typography.caption,
  },
  empty: {
    alignItems: 'center',
  },
  emptyLabel: {
    ...typography.body,
  },
});

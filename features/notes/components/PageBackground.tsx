import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/providers/ThemeProvider';
import { radius } from '@/theme/radius';
import { shadows } from '@/theme/shadows';

interface PageBackgroundProps {
  pageHeight: number;
  seamGap: number;
  pageCount: number;
}

/**
 * Purely decorative stack of A4-styled page rects behind the editor's single
 * continuous TextInput. Text is never split at page boundaries — this just
 * gives the "stack of sheets" illusion as the measured content grows past
 * each page-height increment.
 */
export function PageBackground({ pageHeight, seamGap, pageCount }: PageBackgroundProps): ReactElement {
  const { colors } = useTheme();

  return (
    <View style={styles.container} pointerEvents="none">
      {Array.from({ length: pageCount }, (_, index) => (
        <View
          key={index}
          style={[
            styles.page,
            {
              height: pageHeight,
              marginTop: index === 0 ? 0 : seamGap,
              backgroundColor: colors.background,
              borderColor: colors.border,
            },
            shadows.soft,
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  page: {
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
});

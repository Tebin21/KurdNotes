import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useRTL } from '@/hooks/useRTL';

interface ResponsiveGridProps<T> {
  data: T[];
  columns: number;
  keyExtractor: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  /** Per-cell padding (applied on all sides). Defaults to `tokens.spacing('xs')`. */
  gutter?: number;
}

/**
 * Plain `flexWrap` grid — deliberately not a `FlatList`. The whole dashboard
 * screen scrolls as one unit, and nesting virtualized lists inside a
 * ScrollView is an RN anti-pattern with no real benefit at expected
 * per-folder item counts (tens, not thousands).
 */
export function ResponsiveGrid<T>({
  data,
  columns,
  keyExtractor,
  renderItem,
  gutter: gutterProp,
}: ResponsiveGridProps<T>): ReactElement {
  const tokens = useResponsiveTokens();
  const isRTL = useRTL();
  const gutter = gutterProp ?? tokens.spacing('xs');
  const widthPercent = 100 / columns;
  return (
    <View style={[styles.wrap, { direction: isRTL ? 'rtl' : 'ltr', marginHorizontal: -gutter }]}>
      {data.map((item) => (
        <View
          key={keyExtractor(item)}
          style={[styles.cell, { width: `${widthPercent}%`, padding: gutter }]}
        >
          {renderItem(item)}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {},
});

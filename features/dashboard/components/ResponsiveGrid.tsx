import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '@/theme/spacing';

interface ResponsiveGridProps<T> {
  data: T[];
  columns: number;
  keyExtractor: (item: T) => string;
  renderItem: (item: T) => ReactNode;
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
}: ResponsiveGridProps<T>): ReactElement {
  const widthPercent = 100 / columns;
  return (
    <View style={styles.wrap}>
      {data.map((item) => (
        <View key={keyExtractor(item)} style={[styles.cell, { width: `${widthPercent}%` }]}>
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
    marginHorizontal: -spacing.xs,
  },
  cell: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
});

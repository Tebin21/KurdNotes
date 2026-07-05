import { FlatList, ScrollView, SectionList, VirtualizedList } from 'react-native';

/**
 * Side-effect-only module: forces every scrollable list/view in the app to
 * render without visible scroll indicators, without touching every call
 * site. Must be imported once, early (see app/_layout.tsx), before any
 * screen mounts. Individual call sites can still override this by passing
 * `showsVerticalScrollIndicator`/`showsHorizontalScrollIndicator` explicitly.
 */
const noIndicators = {
  showsVerticalScrollIndicator: false,
  showsHorizontalScrollIndicator: false,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
for (const Component of [ScrollView, FlatList, SectionList, VirtualizedList] as any[]) {
  Component.defaultProps = {
    ...Component.defaultProps,
    ...noIndicators,
  };
}

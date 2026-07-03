import { Stack } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { DragDropProvider } from '@/features/dashboard/dragDrop/DragDropContext';
import { DragGhostOverlay } from '@/features/dashboard/dragDrop/DragGhostOverlay';

export default function AppLayout() {
  return (
    <DragDropProvider>
      <View style={styles.container}>
        <Stack screenOptions={{ headerShown: false }} />
        <DragGhostOverlay />
      </View>
    </DragDropProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

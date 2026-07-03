import { Redirect } from 'expo-router';
import { useOnboardingGate } from '@/hooks/useOnboardingGate';

export default function Index() {
  const { ready, route } = useOnboardingGate();

  if (!ready) {
    return null;
  }

  return <Redirect href={route} />;
}

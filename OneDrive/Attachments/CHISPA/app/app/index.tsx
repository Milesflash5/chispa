import { useEffect } from 'react';
import { router } from 'expo-router';
import { getUser } from '@/services/database';

export default function Index() {
  useEffect(() => {
    (async () => {
      const route = await resolveRoute();
      router.replace(route as any);
    })();
  }, []);

  return null;
}

async function resolveRoute(): Promise<string> {
  try {
    const user = await getUser();
    if (!user?.onboardingCompleted) return '/onboarding';
    if (!user?.placementCompleted) return '/placement';
    return '/(tabs)/learn';
  } catch {
    // DB not ready — brief retry
    await new Promise((r) => setTimeout(r, 300));
    try {
      const user = await getUser();
      if (!user?.onboardingCompleted) return '/onboarding';
      if (!user?.placementCompleted) return '/placement';
      return '/(tabs)/learn';
    } catch {
      return '/onboarding';
    }
  }
}

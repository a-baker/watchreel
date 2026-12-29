import { useLocalStorage } from '@vueuse/core';

// '' until the visitor chooses, then 'yes' or 'no'
export const useAnalyticsConsent = () => useLocalStorage('analytics-consent', '');

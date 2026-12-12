import { useLocale } from '@/libs/i18n/useLocale';
import { isChallengeAvailable } from '@/utils/challengeAvailability';

export const useIsChallengeAvailable = () => isChallengeAvailable(useLocale());

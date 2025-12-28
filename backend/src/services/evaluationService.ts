import murmurhash from 'murmurhash-js';

export const evaluateFlag = (
  key: string,
  userId: string,
  enabled: boolean,
  rolloutPercentage: number
): boolean => {
  if (!enabled) {
    return false;
  }

  if (rolloutPercentage === 0) {
    return false;
  }

  if (rolloutPercentage === 100) {
    return true;
  }

  // Combine key and userId to ensure different distribution per flag
  const hashInput = `${key}:${userId}`;
  const hash = murmurhash.murmur3(hashInput);
  const normalized = hash % 100;

  return normalized < rolloutPercentage;
};

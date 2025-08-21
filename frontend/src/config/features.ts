export const FEATURES = {
  // Включить/выключить принудительный редирект на страницу добавления номера телефона
  FORCE_PHONE_NUMBER_REDIRECT: false,
} as const

export type FeatureKey = keyof typeof FEATURES

export function isFeatureEnabled(feature: FeatureKey): boolean {
  return FEATURES[feature]
}

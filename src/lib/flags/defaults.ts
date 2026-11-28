import { FLAGS, type FlagName } from '@/lib/flags/names'

/** Store works without Flagsmith; flags only turn on optional experiences. */
export const FLAG_BOOLEAN_DEFAULTS: Partial<Record<FlagName, boolean>> = {}

export const FLAG_VALUE_DEFAULTS: Partial<Record<FlagName, string>> = {
  [FLAGS.homepageHeadline]: 'Good days start with great finds ✦',
  [FLAGS.shippingFreeThreshold]: '75',
  [FLAGS.checkoutCtaCopy]: 'Shop the catalog',
}
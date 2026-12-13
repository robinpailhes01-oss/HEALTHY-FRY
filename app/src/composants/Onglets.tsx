import { NativeTabs } from 'expo-router/native-tabs';

import { CREME, DOUX, NUIT } from '@/theme';

/** La barre d'onglets du système iPhone (en verre sur les iPhone récents). */
export default function Onglets() {
  return (
    <NativeTabs
      tintColor={CREME}
      iconColor={{ default: DOUX, selected: CREME }}
      labelStyle={{ default: { color: DOUX }, selected: { color: CREME } }}
      backgroundColor={NUIT}
      blurEffect="systemUltraThinMaterial"
      minimizeBehavior="never">
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Ma semaine</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="calendar" md="calendar_today" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="recettes">
        <NativeTabs.Trigger.Label>Recettes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'book', selected: 'book.fill' }} md="menu_book" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="courses">
        <NativeTabs.Trigger.Label>Courses</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'bag', selected: 'bag.fill' }} md="shopping_bag" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

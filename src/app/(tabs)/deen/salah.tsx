import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition, ReduceMotion } from 'react-native-reanimated';
import { formatDate, isValidDate, today } from '@/core/dates';
import { PRAYERS, prayerName, salahDay, salahId, STATUSES, statusLabel } from '@/core/salah';
import type { DateStr, PrayerId, SalahStatus } from '@/core/types';
import { clearSalah, removeMistakenMiss, saveSalah, type QadaResult } from '@/data/actions';
import { useTable } from '@/data/store';
import { DayStrip } from '@/ui/DayStrip';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { DayRing } from '@/ui/DayRing';
import { toast } from '@/ui/feedback';
import type { IconName } from '@/ui/Icon';
import { useLayout } from '@/ui/layout';
import { Badge, Divider, Screen } from '@/ui/Screen';
import { T } from '@/ui/T';
import { Tap } from '@/ui/Tap';
import { color, prayerHue } from '@/ui/theme';

const layout = LinearTransition.duration(200).reduceMotion(ReduceMotion.System);

export default function SalahScreen() {
  const params = useLocalSearchParams<{ date?: string }>();
  const now = today();
  const [date, setDate] = useState<DateStr>(params.date && isValidDate(params.date) && params.date <= now ? params.date : now);
  const table = useTable('salah');
  const router = useRouter();
  const recorded = Object.keys(salahDay(table, date)).length;

  return (
    <Screen
      title="Salah"
      subtitle="Choose one answer for each prayer. You can change it at any time."
      back="/deen"
      right={
        <Button
          kind="secondary"
          size="s"
          label="Progress"
          icon="calendar-dots"
          onPress={() => router.push('/deen/details/salah')}
        />
      }>
      <DayStrip
        date={date}
        onChange={setDate}
        mark={(d) => <DayRing day={salahDay(table, d)} size={22} stroke={3} faint={d > now} />}
      />
      <View style={{ alignItems: 'center', gap: 4 }}>
        <T v="small" aria-live="polite">
          {recorded ? `${recorded} of 5 prayers recorded` : 'Not recorded yet'}
        </T>
      </View>
      <View style={{ gap: 20 }}>
        {PRAYERS.map((p, i) => (
          <View key={p.id} style={{ gap: 20 }}>
            {i > 0 ? <Divider /> : null}
            <PrayerCard key={date} date={date} prayer={p.id} />
          </View>
        ))}
      </View>
    </Screen>
  );
}

function PrayerCard({ date, prayer }: { date: DateStr; prayer: PrayerId }) {
  const rec = useTable('salah')[salahId(date, prayer)];
  const router = useRouter();
  const { compact } = useLayout();
  const h = prayerHue[prayer];
  const name = prayerName(prayer);

  const announce = (text: string, r: QadaResult) => toast(text, { label: 'Undo', run: r.undo });

  const choose = (status: SalahStatus) => {
    if (rec?.status === status) return;
    const r = saveSalah(date, prayer, status);
    const base = `${name}: ${statusLabel(status)}.`;
    if (status === 'missed') {
      announce(
        r.change > 0
          ? `${base} 1 added to your ${name} Qada total.`
          : `${base} Already in your Qada total, so nothing was added.`,
        r
      );
    } else if (r.change < 0) {
      announce(`${base} Corrected: 1 removed from your ${name} Qada total.`, r);
    } else if (r.change > 0) {
      announce(`${base} This day is covered by a past entry, so your ${name} Qada total went up by 1.`, r);
    } else if (status === 'qada' && rec?.status === 'missed') {
      announce(`${base} Your Qada total has not changed.`, r);
    } else {
      announce(`${base} Saved.`, r);
    }
  };

  const clear = () => {
    const r = clearSalah(date, prayer);
    announce(
      r.change < 0
        ? `${name} record deleted. 1 removed from your Qada total.`
        : `${name} record deleted for ${formatDate(date)}.`,
      r
    );
  };

  return (
    <Animated.View layout={layout} style={{ gap: 13 }}>
      <View style={styles.head}>
        <Badge icon={h.icon as IconName} hue={h} size={46} />
        <View style={{ flex: 1 }}>
          <T v="h2" heading={2}>
            {name}
          </T>
          <T v="small">{statusLabel(rec?.status)}</T>
        </View>
        {rec ? (
          <Tap onPress={clear} style={styles.clear} aria-label={`Clear the ${name} record`}>
            <T v="label" color={color.muted}>
              Clear
            </T>
          </Tap>
        ) : null}
      </View>
      <View role="radiogroup" aria-label={name} style={styles.options}>
        {STATUSES.map((s) => (
          <View key={s.id} style={{ width: compact ? '50%' : '25%', padding: 4 }}>
            <Chip
              role="radio"
              label={compact ? s.label : s.short}
              on={rec?.status === s.id}
              onPress={() => choose(s.id)}
              testID={`${prayer}-${s.id}`}
              style={{ paddingHorizontal: 8 }}
            />
          </View>
        ))}
      </View>
      {rec?.status === 'missed' ? (
        <Animated.View entering={FadeIn.duration(200).reduceMotion(ReduceMotion.System)}>
          <T v="small">Counted once in your {name} Qada total. When you make it up, record it in the Qada section.</T>
        </Animated.View>
      ) : null}
      {rec?.status === 'qada' && rec.missedAt ? (
        <Animated.View
          entering={FadeIn.duration(200).reduceMotion(ReduceMotion.System)}
          style={{ gap: 8, alignItems: 'flex-start' }}>
          <T v="small">
            This prayer is still in your Qada total, because you first chose “Didn’t pray”. Record the make-up in the Qada section
            to take it off.
          </T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Button
              size="s"
              label="Open Qada"
              onPress={() => router.push({ pathname: '/deen/qada', params: { makeup: prayer } })}
            />
            <Button
              size="s"
              kind="secondary"
              label="“Didn’t pray” was a mistake"
              onPress={() => announce(`Corrected: 1 removed from your ${name} Qada total.`, removeMistakenMiss(date, prayer))}
            />
          </View>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  options: { flexDirection: 'row', flexWrap: 'wrap', margin: -4 },
  clear: { minHeight: 40, paddingHorizontal: 12, justifyContent: 'center' },
});

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { daysBetween, formatDate, relativeDay, today } from '@/core/dates';
import { totalOutstanding } from '@/core/qada';
import { PRAYERS, prayerName } from '@/core/salah';
import type { PrayerId, QadaLogRec, QadaLogType } from '@/core/types';
import { deleteMakeup, deletePast, saveMakeup, useQada } from '@/data/actions';
import { useTable } from '@/data/store';
import { Button, IconButton } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { DateField } from '@/ui/DatePicker';
import { confirm, toast } from '@/ui/feedback';
import { NumberField, readNumber } from '@/ui/Field';
import { formatNumber, listWords, plural } from '@/ui/format';
import type { IconName } from '@/ui/Icon';
import { Badge, Empty, List, Note, Row, Screen, Section } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { Sheet } from '@/ui/Sheet';
import { T } from '@/ui/T';
import { color, hue, prayerHue } from '@/ui/theme';

export default function QadaScreen() {
  const params = useLocalSearchParams<{ makeup?: string }>();
  const router = useRouter();
  const totals = useQada();
  const past = useTable('qadaPast');
  const makeups = useTable('qadaMakeup');
  const all = totalOutstanding(totals);
  const asked = PRAYERS.find((p) => p.id === params.makeup)?.id;
  const [sheet, setSheet] = useState<{ open: boolean; prayer: PrayerId; editId?: string }>({
    open: Boolean(asked),
    prayer: asked ?? 'fajr',
  });

  const pastList = Object.entries(past).sort((a, b) => b[1].addedAt - a[1].addedAt);
  const makeupList = Object.entries(makeups).sort((a, b) => b[1].addedAt - a[1].addedAt);
  const firstOwed = PRAYERS.find((p) => totals[p.id].outstanding > 0)?.id ?? 'fajr';

  return (
    <Screen title="Qada" subtitle="Missed prayers you still plan to make up." back="/deen">
      <View style={{ gap: 6 }}>
        <T v="hero" testID="qada-total">
          {formatNumber(all)}
        </T>
        <T>{all === 1 ? 'prayer outstanding' : 'prayers outstanding'}</T>
      </View>

      <View style={styles.balances}>
        {PRAYERS.map((p) => (
          <View key={p.id} style={styles.balance} aria-label={`${p.name}: ${totals[p.id].outstanding} outstanding`}>
            <Badge icon={prayerHue[p.id].icon as IconName} hue={prayerHue[p.id]} size={40} />
            <T v="h2" tabular testID={`qada-${p.id}`} numberOfLines={1}>
              {formatNumber(totals[p.id].outstanding)}
            </T>
            <T v="small" numberOfLines={1}>
              {p.name}
            </T>
          </View>
        ))}
      </View>

      <View style={{ gap: 10 }}>
        <Button
          label="Record make-up prayers"
          icon="check"
          disabled={!all}
          testID="open-makeup"
          onPress={() => setSheet({ open: true, prayer: firstOwed })}
        />
        <Button
          kind="secondary"
          label="Add past missed prayers"
          icon="calculator"
          testID="open-calculator"
          onPress={() => router.push('/deen/qada/calculator')}
        />
      </View>
      <Note>
        Choosing “Didn’t pray” in Salah adds one here. Only make-up prayers you record on this page take the total down.
      </Note>

      {pastList.length ? (
        <Section title="Past entries" gap={4}>
          <List>
            {pastList.map(([id, e]) => (
              <Row
                key={id}
                title={listWords(e.prayers.length === 5 ? ['All five prayers'] : e.prayers.map(prayerName))}
                note={`${formatDate(e.start)} to ${formatDate(e.end)}, ${plural(daysBetween(e.start, e.end), 'day')}`}
                right={
                  <View style={{ flexDirection: 'row' }}>
                    <IconButton
                      icon="pencil-simple"
                      label="Edit this past entry"
                      onPress={() => router.push({ pathname: '/deen/qada/calculator', params: { id } })}
                    />
                    <IconButton
                      icon="trash"
                      label="Delete this past entry"
                      onPress={() =>
                        confirm({
                          title: 'Delete this past entry?',
                          body: 'The prayers it added will be taken off your Qada total. This is a correction, not a make-up.',
                          confirm: 'Delete',
                          danger: true,
                          run: () => toast('Past entry deleted.', { label: 'Undo', run: deletePast(id).undo }),
                        })
                      }
                    />
                  </View>
                }
              />
            ))}
          </List>
        </Section>
      ) : null}

      {makeupList.length ? (
        <Section title="Make-up prayers" gap={4}>
          <List>
            {makeupList.map(([id, m]) => (
              <Row
                key={id}
                left={<Badge icon={prayerHue[m.prayer].icon as IconName} hue={prayerHue[m.prayer]} size={38} />}
                title={`${formatNumber(m.count)} ${prayerName(m.prayer)}`}
                note={relativeDay(m.date)}
                right={
                  <View style={{ flexDirection: 'row' }}>
                    <IconButton
                      icon="pencil-simple"
                      label="Edit this make-up entry"
                      onPress={() => setSheet({ open: true, prayer: m.prayer, editId: id })}
                    />
                    <IconButton
                      icon="trash"
                      label="Delete this make-up entry"
                      onPress={() =>
                        confirm({
                          title: 'Delete this make-up entry?',
                          body: `${plural(m.count, `${prayerName(m.prayer)} prayer`)} will go back on your Qada total.`,
                          confirm: 'Delete',
                          danger: true,
                          run: () => toast('Make-up entry deleted.', { label: 'Undo', run: deleteMakeup(id).undo }),
                        })
                      }
                    />
                  </View>
                }
              />
            ))}
          </List>
        </Section>
      ) : null}

      <History />

      <MakeupSheet
        key={`${sheet.open}-${sheet.editId}-${sheet.prayer}`}
        {...sheet}
        onClose={() => setSheet((s) => ({ ...s, open: false }))}
      />
    </Screen>
  );
}

function MakeupSheet({
  open,
  prayer: initial,
  editId,
  onClose,
}: {
  open: boolean;
  prayer: PrayerId;
  editId?: string;
  onClose: () => void;
}) {
  const totals = useQada();
  const old = useTable('qadaMakeup')[editId ?? ''];
  const [prayer, setPrayer] = useState<PrayerId>(old?.prayer ?? initial);
  const [count, setCount] = useState(String(old?.count ?? 1));
  const [date, setDate] = useState(old?.date ?? today());
  const limit = totals[prayer].outstanding + (old?.prayer === prayer ? old.count : 0);
  const n = readNumber(count) ?? 0;
  const error = !limit
    ? `You have no ${prayerName(prayer)} prayers outstanding.`
    : n > limit
      ? `You have ${formatNumber(limit)} ${prayerName(prayer)} outstanding. Enter ${formatNumber(limit)} or fewer.`
      : null;

  const save = () => {
    const r = saveMakeup({ prayer, count: n, date }, editId);
    onClose();
    toast(`${plural(n, `${prayerName(prayer)} make-up prayer`)} recorded.`, { label: 'Undo', run: r.undo });
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={editId ? 'Edit make-up prayers' : 'Record make-up prayers'}
      footer={
        <Button
          label={editId ? 'Save changes' : 'Save make-up prayers'}
          disabled={n < 1 || Boolean(error)}
          onPress={save}
          testID="save-makeup"
        />
      }>
      <View style={{ gap: 8 }}>
        <T v="label">Which prayer did you make up?</T>
        <View style={styles.chips} role="radiogroup" aria-label="Prayer">
          {PRAYERS.map((p) => (
            <Chip
              key={p.id}
              role="radio"
              label={p.name}
              on={prayer === p.id}
              onPress={() => setPrayer(p.id)}
              testID={`makeup-${p.id}`}
            />
          ))}
        </View>
      </View>
      <NumberField
        label="How many did you complete?"
        value={count}
        onChange={setCount}
        steps={1}
        big
        error={error}
        hint={`${formatNumber(limit)} outstanding. This will leave ${formatNumber(Math.max(0, limit - n))}.`}
        testID="makeup-count"
      />
      <DateField label="Date" value={date} onChange={setDate} max={today()} />
    </Sheet>
  );
}

const FILTERS: { value: 'all' | 'added' | 'made' | 'fixed'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'added', label: 'Added' },
  { value: 'made', label: 'Made up' },
  { value: 'fixed', label: 'Corrected' },
];
const GROUP: Record<QadaLogType, 'added' | 'made' | 'fixed'> = {
  missed: 'added',
  past: 'added',
  makeup: 'made',
  'makeup-change': 'fixed',
  correction: 'fixed',
};

function describeLog(l: QadaLogRec): { title: string; note: string } {
  const name = prayerName(l.prayer);
  if (l.type === 'missed') return { title: `${name} not prayed`, note: `Salah record for ${formatDate(l.date)}` };
  if (l.type === 'past') {
    const [a, b] = (l.detail ?? '').split('/');
    return { title: `${name} from a past entry`, note: a && b ? `${formatDate(a)} to ${formatDate(b)}` : formatDate(l.date) };
  }
  if (l.type === 'makeup') return { title: `${name} made up`, note: formatDate(l.date) };
  return { title: `${name} corrected`, note: [l.detail, l.date && formatDate(l.date)].filter(Boolean).join(', ') };
}

function History() {
  const table = useTable('qadaLog');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('all');
  const [shown, setShown] = useState(12);
  const list = useMemo(
    () =>
      Object.entries(table)
        .filter(([, l]) => filter === 'all' || GROUP[l.type] === filter)
        .sort((a, b) => b[1].at - a[1].at),
    [table, filter]
  );
  return (
    <Section title="History">
      {Object.keys(table).length ? (
        <>
          <Segmented label="Show" options={FILTERS} value={filter} onChange={setFilter} />
          {list.length ? (
            <List>
              {list.slice(0, shown).map(([id, l]) => {
                const d = describeLog(l);
                return (
                  <Row
                    key={id}
                    title={d.title}
                    note={d.note}
                    right={
                      <T v="h3" tabular color={l.delta < 0 ? color.good : color.ink}>
                        {l.delta > 0 ? `+${formatNumber(l.delta)}` : `−${formatNumber(-l.delta)}`}
                      </T>
                    }
                  />
                );
              })}
            </List>
          ) : (
            <T>Nothing of this kind yet.</T>
          )}
          {list.length > shown ? <Button kind="secondary" label="Show more" onPress={() => setShown(shown + 30)} /> : null}
        </>
      ) : (
        <Empty
          icon="clock-counter-clockwise"
          hue={hue.qada}
          title="No history yet"
          body="Every addition, correction and make-up will be listed here with its date."
        />
      )}
    </Section>
  );
}

const styles = StyleSheet.create({
  balances: { flexDirection: 'row' },
  balance: { flex: 1, alignItems: 'center', gap: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});

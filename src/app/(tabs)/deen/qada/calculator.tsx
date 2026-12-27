import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { addDays, daysInYear, formatDate, isLeapYear, today } from '@/core/dates';
import { previewPast } from '@/core/qada';
import { PRAYER_IDS, PRAYERS, prayerName } from '@/core/salah';
import type { PrayerId } from '@/core/types';
import { savePast } from '@/data/actions';
import { useTable } from '@/data/store';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { DateField } from '@/ui/DatePicker';
import { toast } from '@/ui/feedback';
import { NumberField } from '@/ui/Field';
import { formatNumber, plural } from '@/ui/format';
import { Divider, Note, Screen, Section, useGoBack } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { T } from '@/ui/T';
import { color, prayerHue } from '@/ui/theme';

const FIRST_YEAR = 1900;

export default function QadaCalculator() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const past = useTable('qadaPast');
  const salah = useTable('salah');
  const old = id ? past[id] : undefined;
  const goBack = useGoBack('/deen/qada');
  const now = today();
  const thisYear = Number(now.slice(0, 4));
  const oldIsYear = old && old.start.endsWith('-01-01') && old.end === `${old.start.slice(0, 4)}-12-31`;

  const [prayers, setPrayers] = useState<PrayerId[]>(old?.prayers ?? []);
  const [mode, setMode] = useState<'year' | 'dates'>(old && !oldIsYear ? 'dates' : 'year');
  const [yearText, setYearText] = useState(oldIsYear ? old.start.slice(0, 4) : String(thisYear - 1));
  const [from, setFrom] = useState(old?.start ?? addDays(now, -30));
  const [to, setTo] = useState(old?.end ?? addDays(now, -1));

  const year = Number(yearText);
  const yearOk = yearText.length === 4 && year >= FIRST_YEAR && year <= thisYear;
  const start = mode === 'year' ? `${yearText}-01-01` : from;
  const end = mode === 'year' ? `${yearText}-12-31` : to;
  const datesOk = mode === 'dates' ? from <= to : yearOk;
  const ready = datesOk && prayers.length > 0;

  const preview = useMemo(
    () => (ready ? previewPast({ prayers, start, end }, { salah, past }, { ignoreId: old ? id : undefined, now }) : null),
    [ready, prayers, start, end, salah, past, id, old, now]
  );
  const skipped = preview?.rows.some((r) => r.alreadyCounted || r.recordedPrayed);

  const toggle = (p: PrayerId) =>
    setPrayers((list) => PRAYER_IDS.filter((x) => (x === p ? !list.includes(x) : list.includes(x))));

  const save = () => {
    const r = savePast({ prayers, start, end }, old ? id : undefined);
    goBack();
    toast(old ? 'Past entry changed. Your Qada total is up to date.' : `${formatNumber(r.change)} added to your Qada total.`, {
      label: 'Undo',
      run: r.undo,
    });
  };

  return (
    <Screen
      title={old ? 'Edit past entry' : 'Qada calculator'}
      subtitle="Count prayers missed over a past year or between two dates."
      back="/deen/qada">
      <Section title="Which prayers?">
        <View style={styles.chips}>
          {PRAYERS.map((p) => (
            <Chip
              key={p.id}
              role="checkbox"
              label={p.name}
              on={prayers.includes(p.id)}
              onPress={() => toggle(p.id)}
              testID={`calc-${p.id}`}
            />
          ))}
          <Chip
            role="checkbox"
            label="All five"
            on={prayers.length === 5}
            onPress={() => setPrayers(prayers.length === 5 ? [] : [...PRAYER_IDS])}
            testID="calc-all"
          />
        </View>
      </Section>

      <Section title="When?">
        <Segmented
          label="Period"
          options={[
            { value: 'year', label: 'A full year' },
            { value: 'dates', label: 'Custom dates' },
          ]}
          value={mode}
          onChange={setMode}
        />
        {mode === 'year' ? (
          <NumberField
            label="Year"
            value={yearText}
            onChange={(t) => setYearText(t.slice(0, 4))}
            steps={1}
            big
            testID="calc-year"
            error={yearOk ? null : `Enter a year from ${FIRST_YEAR} to ${thisYear}.`}
            hint={
              yearOk ? `${year} has ${daysInYear(year)} days${isLeapYear(year) ? ' because it is a leap year' : ''}.` : undefined
            }
          />
        ) : (
          <View style={{ gap: 14 }}>
            <DateField
              label="First day"
              value={from}
              onChange={(d) => {
                setFrom(d);
                if (d > to) setTo(d);
              }}
              max={now}
            />
            <DateField label="Last day" value={to} onChange={setTo} min={from} max={now} />
          </View>
        )}
      </Section>

      <Section title="Check before adding">
        {!preview ? (
          <T>Choose at least one prayer{datesOk ? '' : ' and a valid period'} to see the count.</T>
        ) : (
          <View style={{ gap: 14 }}>
            <View style={styles.table} role="table">
              {preview.rows.map((r) => (
                <View key={r.prayer} style={{ gap: 3 }} role="row">
                  <View style={styles.line}>
                    <View style={[styles.dot, { backgroundColor: prayerHue[r.prayer].solid }]} />
                    <T v="h3" style={{ flex: 1 }}>
                      {prayerName(r.prayer)}
                    </T>
                    <T v="h3" tabular>
                      {formatNumber(r.toAdd)}
                    </T>
                  </View>
                  {r.alreadyCounted || r.recordedPrayed ? (
                    <T v="small" style={{ paddingLeft: 22 }}>
                      {[
                        plural(r.days, 'day'),
                        r.alreadyCounted ? `${formatNumber(r.alreadyCounted)} already in your total` : null,
                        r.recordedPrayed ? `${formatNumber(r.recordedPrayed)} recorded as prayed` : null,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </T>
                  ) : null}
                </View>
              ))}
              <Divider />
              <View style={styles.line}>
                <T v="h3" style={{ flex: 1 }}>
                  {old ? 'This entry will count' : 'To add'}
                </T>
                <T v="figure" testID="calc-total">
                  {formatNumber(preview.totalToAdd)}
                </T>
              </View>
              <T v="small">
                {formatDate(start)} to {formatDate(end)}: {plural(preview.days, 'day')} for {plural(prayers.length, 'prayer')} a
                day.
              </T>
            </View>
            {skipped ? (
              <Note tone="good" icon="check-circle">
                Days that are already in your total, or recorded in Salah as prayed, are left out so nothing is counted twice.
              </Note>
            ) : null}
            {preview.futureDays > 0 ? (
              <Note tone="warn" icon="warning-circle">
                <T v="small" color={color.warnInk}>
                  {plural(preview.futureDays, 'day in this period has', 'days in this period have')} not happened yet.
                </T>
                <Button
                  size="s"
                  kind="secondary"
                  label="Stop at today"
                  onPress={() => {
                    setMode('dates');
                    setFrom(start);
                    setTo(now);
                  }}
                />
              </Note>
            ) : null}
          </View>
        )}
        <Button
          label={
            old
              ? 'Save changes'
              : preview?.totalToAdd
                ? `Add ${formatNumber(preview.totalToAdd)} to my Qada total`
                : 'Add to my Qada total'
          }
          disabled={!preview || (!old && !preview.totalToAdd)}
          onPress={save}
          testID="calc-save"
        />
        <T v="small">
          This only counts days and keeps your record. It is not a religious ruling and does not know your circumstances. For
          questions about what applies to you, ask a scholar you trust.
        </T>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  table: { gap: 12 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 10, height: 10, borderRadius: 5 },
});

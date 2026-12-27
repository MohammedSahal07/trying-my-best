import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { rangeFor, relativeDay, today } from '@/core/dates';
import { COMMITMENTS, commitmentId, summariseCommitment } from '@/core/streaks';
import type { CommitmentKey } from '@/core/types';
import { saveCommitment } from '@/data/actions';
import { useTable } from '@/data/store';
import { DayStrip } from '@/ui/DayStrip';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { toast } from '@/ui/feedback';
import { plural } from '@/ui/format';
import type { IconName } from '@/ui/Icon';
import { Badge, Divider, Screen } from '@/ui/Screen';
import { T } from '@/ui/T';
import { Tap } from '@/ui/Tap';
import { color, hue } from '@/ui/theme';

export const COMMITMENT_ICON: Record<CommitmentKey, IconName> = { movies: 'film-slate', songs: 'music-notes' };

export default function CommitmentsScreen() {
  const [date, setDate] = useState(today());
  const table = useTable('commitment');
  const router = useRouter();
  return (
    <Screen
      title="Personal Commitments"
      subtitle="Record each day honestly, whichever answer it is."
      back="/deen"
      right={
        <Button
          kind="secondary"
          size="s"
          label="Progress"
          icon="calendar-dots"
          onPress={() => router.push('/deen/details/commitments')}
        />
      }>
      <DayStrip
        date={date}
        onChange={setDate}
        mark={(d) => (
          <View style={{ flexDirection: 'row', gap: 3 }}>
            {COMMITMENTS.map((c) => {
              const rec = table[commitmentId(c.key, d)];
              return (
                <View
                  key={c.key}
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: !rec ? '#DCDCE2' : rec.kept ? hue[c.key].solid : '#3A3A40',
                  }}
                />
              );
            })}
          </View>
        )}
      />
      {COMMITMENTS.map((c, i) => (
        <View key={c.key} style={{ gap: 26 }}>
          {i > 0 ? <Divider /> : null}
          <CommitmentCard k={c.key} name={c.name} date={date} />
        </View>
      ))}
    </Screen>
  );
}

function CommitmentCard({ k, name, date }: { k: CommitmentKey; name: string; date: string }) {
  const table = useTable('commitment');
  const rec = table[commitmentId(k, date)];
  const s = summariseCommitment(table, k, rangeFor('month', today()));
  const choose = (kept: boolean | null) => {
    if (kept != null && rec?.kept === kept) return;
    const undo = saveCommitment(k, date, kept);
    const day = relativeDay(date).toLowerCase();
    toast(kept == null ? `Record deleted for ${day}.` : `${name}: ${kept ? 'kept' : 'not kept'} for ${day}.`, {
      label: 'Undo',
      run: undo,
    });
  };
  return (
    <View style={{ gap: 14 }}>
      <View style={styles.head}>
        <Badge icon={COMMITMENT_ICON[k]} hue={hue[k]} size={48} />
        <View style={{ flex: 1 }}>
          <T v="h2" heading={2}>
            {name}
          </T>
          <T v="small">{!rec ? 'Not recorded' : rec.kept ? 'Kept' : 'Not kept'}</T>
        </View>
        {rec ? (
          <Tap
            onPress={() => choose(null)}
            style={{ minHeight: 40, paddingHorizontal: 12, justifyContent: 'center' }}
            aria-label={`Clear ${name}`}>
            <T v="label" color={color.muted}>
              Clear
            </T>
          </Tap>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }} role="radiogroup" aria-label={name}>
        <Chip
          role="radio"
          label="Kept"
          on={rec?.kept === true}
          onPress={() => choose(true)}
          style={{ flex: 1 }}
          testID={`${k}-kept`}
        />
        <Chip
          role="radio"
          label="Not kept"
          on={rec?.kept === false}
          onPress={() => choose(false)}
          style={{ flex: 1 }}
          testID={`${k}-not`}
        />
      </View>
      <View style={{ flexDirection: 'row', gap: 24 }}>
        <View style={{ flex: 1 }}>
          <T v="figure" testID={`${k}-current`}>
            {s.current}
          </T>
          <T v="small">{s.current === 1 ? 'day in a row, currently' : 'days in a row, currently'}</T>
        </View>
        <View style={{ flex: 1 }}>
          <T v="figure" testID={`${k}-total`}>
            {s.totalKept}
          </T>
          <T v="small">{s.totalKept === 1 ? 'day marked as kept in total' : 'days marked as kept in total'}</T>
        </View>
      </View>
      <T v="small">
        This month: kept on {plural(s.kept, 'day')}, not recorded on {plural(s.notRecorded, 'day')}.
      </T>
    </View>
  );
}

const styles = StyleSheet.create({ head: { flexDirection: 'row', alignItems: 'center', gap: 13 } });

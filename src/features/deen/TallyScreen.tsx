import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { LinearTransition, ReduceMotion } from 'react-native-reanimated';
import { relativeDay, today } from '@/core/dates';
import type { TallyType } from '@/core/types';
import { addToTally, saveTallyItem, setTallyCount } from '@/data/actions';
import { Button, IconButton } from '@/ui/Button';
import { toast } from '@/ui/feedback';
import { NumberField, readNumber, TextField } from '@/ui/Field';
import { formatNumber } from '@/ui/format';
import { tick } from '@/ui/haptics';
import { Icon } from '@/ui/Icon';
import { Empty, Note, Screen } from '@/ui/Screen';
import { Sheet } from '@/ui/Sheet';
import { isArabic, T } from '@/ui/T';
import { Tap } from '@/ui/Tap';
import { color, radius } from '@/ui/theme';
import { DayStrip } from '@/ui/DayStrip';
import { TALLY } from './tallyWords';
import { useTallyCounts, useTallyItems } from './useDeen';

export function TallyScreen({ type }: { type: TallyType }) {
  const w = TALLY[type];
  const items = useTallyItems(type);
  const counts = useTallyCounts(type);
  const router = useRouter();
  const [date, setDate] = useState(today());
  const [adding, setAdding] = useState(false);
  const [setting, setSetting] = useState<{ id: string; name: string; count: number } | null>(null);
  const countFor = (id: string) => counts.find((c) => c.itemId === id && c.date === date)?.count;
  const daysWith = new Set(counts.map((c) => c.date));

  return (
    <Screen
      title={w.title}
      subtitle="Your own list, private to you."
      back="/deen"
      right={
        <Button
          kind="secondary"
          size="s"
          label="Progress"
          icon="calendar-dots"
          onPress={() => router.push({ pathname: '/deen/details/[metric]', params: { metric: type } })}
        />
      }>
      {items.length === 0 ? (
        <Empty icon={w.icon} hue={w.hue} title={`Your ${w.item} list is empty`} body={w.empty}>
          <Button label={`Add a ${w.item}`} icon="plus" onPress={() => setAdding(true)} testID="add-item" />
        </Empty>
      ) : (
        <>
          <DayStrip
            date={date}
            onChange={setDate}
            mark={(d) => (
              <View
                style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: daysWith.has(d) ? w.hue.solid : '#DCDCE2' }}
              />
            )}
          />
          <View style={{ gap: 12 }}>
            {items.map((item) => {
              const n = countFor(item.id);
              return (
                <Animated.View
                  key={item.id}
                  layout={LinearTransition.duration(200).reduceMotion(ReduceMotion.System)}
                  style={[styles.item, { backgroundColor: w.hue.soft }]}>
                  <Tap
                    squeeze={0.99}
                    style={styles.name}
                    onPress={() => router.push({ pathname: '/deen/item/[id]', params: { id: item.id, date } })}
                    aria-label={`${item.name}. Open counter and history`}>
                    <T v={isArabic(item.name) ? 'arabic' : 'h3'} color={w.hue.deep} numberOfLines={3}>
                      {item.name}
                    </T>
                    <T v="small" color={w.hue.deep}>
                      {n == null ? 'Not recorded' : `${formatNumber(n)} ${date === today() ? 'today' : 'on this day'}`}
                    </T>
                  </Tap>
                  <View style={styles.controls}>
                    <IconButton
                      icon="minus"
                      label={`Take one off ${item.name}`}
                      disabled={!n}
                      onPress={() => addToTally(type, item.id, date, -1)}
                      bg="#FFFFFF"
                      size={42}
                      iconSize={17}
                      weight="bold"
                    />
                    <Tap
                      onPress={() => setSetting({ id: item.id, name: item.name, count: n ?? 0 })}
                      style={styles.count}
                      aria-label={`${item.name}: ${n ?? 'not recorded'}. Type a number`}>
                      <T v="h2" tabular center testID={`count-${item.name}`}>
                        {n == null ? '–' : formatNumber(n)}
                      </T>
                    </Tap>
                    <IconButton
                      icon="plus"
                      label={`Add one to ${item.name}`}
                      onPress={() => {
                        tick();
                        addToTally(type, item.id, date, 1);
                      }}
                      bg={color.black}
                      tint="#FFFFFF"
                      size={52}
                      iconSize={20}
                      weight="bold"
                    />
                  </View>
                </Animated.View>
              );
            })}
          </View>
          <Button label={`Add a ${w.item}`} icon="plus" onPress={() => setAdding(true)} testID="add-item" />
        </>
      )}
      <Note icon="lock-key">{`Only you can see this list. The app never suggests or adds a ${w.item} for you.`}</Note>
      <ItemSheet open={adding} type={type} onClose={() => setAdding(false)} />
      <CountSheet key={setting?.id ?? 'none'} target={setting} type={type} date={date} onClose={() => setSetting(null)} />
    </Screen>
  );
}

export function ItemSheet({
  open,
  type,
  onClose,
  existing,
}: {
  open: boolean;
  type: TallyType;
  onClose: () => void;
  existing?: { id: string; name: string; text?: string };
}) {
  return <ItemForm key={String(open)} open={open} type={type} onClose={onClose} existing={existing} />;
}

function ItemForm({
  open,
  type,
  onClose,
  existing,
}: {
  open: boolean;
  type: TallyType;
  onClose: () => void;
  existing?: { id: string; name: string; text?: string };
}) {
  const w = TALLY[type];
  const [name, setName] = useState(existing?.name ?? '');
  const [text, setText] = useState(existing?.text ?? '');
  const save = () => {
    if (!name.trim()) return;
    saveTallyItem(type, name.trim(), text.trim(), existing?.id);
    onClose();
    toast(existing ? 'Changes saved.' : `${name.trim()} added.`);
  };
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={existing ? `Edit ${w.item}` : `Add a ${w.item}`}
      footer={
        <Button label={existing ? 'Save changes' : `Add ${w.item}`} disabled={!name.trim()} onPress={save} testID="save-item" />
      }>
      <TextField
        label="Name"
        value={name}
        onChangeText={setName}
        hint={w.nameHint}
        maxLength={120}
        autoFocus
        testID="item-name"
      />
      <TextField
        label="Words or notes (optional)"
        value={text}
        onChangeText={setText}
        multiline
        maxLength={2000}
        testID="item-text"
      />
    </Sheet>
  );
}

export function CountSheet({
  target,
  type,
  date,
  onClose,
}: {
  target: { id: string; name: string; count: number } | null;
  type: TallyType;
  date: string;
  onClose: () => void;
}) {
  const [value, setValue] = useState(String(target?.count ?? 0));
  const n = readNumber(value);
  return (
    <Sheet
      open={target != null}
      onClose={onClose}
      title={target?.name ?? ''}
      footer={
        <>
          <Button
            label="Save count"
            disabled={n == null}
            testID="save-count"
            onPress={() => {
              const undo = setTallyCount(type, target!.id, date, n!);
              onClose();
              toast(`${formatNumber(n!)} saved for ${relativeDay(date).toLowerCase()}.`, { label: 'Undo', run: undo });
            }}
          />
          <Button
            kind="quiet"
            label="Delete this day’s count"
            onPress={() => {
              const undo = setTallyCount(type, target!.id, date, null);
              onClose();
              toast('Count deleted.', { label: 'Undo', run: undo });
            }}
          />
        </>
      }>
      <NumberField
        label={`Count for ${relativeDay(date).toLowerCase()}`}
        value={value}
        onChange={setValue}
        steps={1}
        big
        testID="count-input"
      />
    </Sheet>
  );
}

export function CounterButton({
  count,
  onPress,
  size,
  h,
}: {
  count: number | undefined;
  onPress: () => void;
  size: number;
  h: { solid: string; soft: string; deep: string };
}) {
  return (
    <Tap
      squeeze={0.95}
      onPress={() => {
        tick();
        onPress();
      }}
      aria-label={`Count one. ${count ?? 0} so far`}
      testID="counter"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: h.soft,
        borderWidth: 10,
        borderColor: h.solid,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <T v="hero" style={{ fontSize: 72, lineHeight: 82 }} color={h.deep}>
        {formatNumber(count ?? 0)}
      </T>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <Icon name="plus" size={13} weight="bold" color={h.deep} />
        <T v="small" color={h.deep}>
          Tap to count
        </T>
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  item: {
    borderRadius: radius.l,
    padding: 14,
    paddingLeft: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  name: { flexGrow: 1, flexShrink: 1, flexBasis: 150, gap: 2, minHeight: 52, justifyContent: 'center' },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 'auto' },
  count: { minWidth: 58, minHeight: 48, justifyContent: 'center' },
});

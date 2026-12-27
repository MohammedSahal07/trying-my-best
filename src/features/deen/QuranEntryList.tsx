import { useState } from 'react';
import { View } from 'react-native';
import { relativeDay, today } from '@/core/dates';
import type { QuranRec } from '@/core/types';
import { removeRecord, saveQuran } from '@/data/actions';
import { Button, IconButton } from '@/ui/Button';
import { DateField } from '@/ui/DatePicker';
import { toast } from '@/ui/feedback';
import { NumberField, readNumber } from '@/ui/Field';
import { formatMinutes } from '@/ui/format';
import { Badge, List, Row } from '@/ui/Screen';
import { Sheet } from '@/ui/Sheet';
import { hue } from '@/ui/theme';

type Entry = QuranRec & { id: string };

export function QuranEntryList({ items }: { items: Entry[] }) {
  const [editing, setEditing] = useState<Entry | null>(null);
  const [shown, setShown] = useState(20);
  return (
    <View style={{ gap: 10 }}>
      <List>
        {items.slice(0, shown).map((e) => (
          <Row
            key={e.id}
            left={
              <Badge
                icon={e.type === 'read' ? 'book-open-text' : 'headphones'}
                hue={e.type === 'read' ? hue.reading : hue.listening}
                size={38}
              />
            }
            title={formatMinutes(e.minutes)}
            note={relativeDay(e.date)}
            right={
              <View style={{ flexDirection: 'row' }}>
                <IconButton
                  icon="pencil-simple"
                  label={`Edit ${formatMinutes(e.minutes)}, ${relativeDay(e.date)}`}
                  onPress={() => setEditing(e)}
                />
                <IconButton
                  icon="trash"
                  label={`Delete ${formatMinutes(e.minutes)}, ${relativeDay(e.date)}`}
                  onPress={() => toast('Entry deleted.', { label: 'Undo', run: removeRecord('quran', e.id) })}
                />
              </View>
            }
          />
        ))}
      </List>
      {items.length > shown ? <Button kind="secondary" label="Show more" onPress={() => setShown(shown + 40)} /> : null}
      <EditSheet key={editing?.id ?? 'none'} entry={editing} onClose={() => setEditing(null)} />
    </View>
  );
}

function EditSheet({ entry, onClose }: { entry: Entry | null; onClose: () => void }) {
  const [minutes, setMinutes] = useState(String(entry?.minutes ?? ''));
  const [date, setDate] = useState(entry?.date ?? today());
  const n = readNumber(minutes) ?? 0;
  return (
    <Sheet
      open={entry != null}
      onClose={onClose}
      title={entry?.type === 'listen' ? 'Edit listening time' : 'Edit reading time'}
      footer={
        <Button
          label="Save changes"
          disabled={n < 1 || n > 1440}
          testID="save-edit"
          onPress={() => {
            const undo = saveQuran({ type: entry!.type, minutes: n, date }, entry!.id);
            onClose();
            toast('Entry changed.', { label: 'Undo', run: undo });
          }}
        />
      }>
      <NumberField
        label="Minutes"
        value={minutes}
        onChange={(t) => setMinutes(t.slice(0, 4))}
        steps={5}
        big
        unit="min"
        error={n > 1440 ? 'A day has 1,440 minutes.' : null}
        testID="edit-minutes"
      />
      <DateField label="Date" value={date} onChange={setDate} max={today()} />
    </Sheet>
  );
}

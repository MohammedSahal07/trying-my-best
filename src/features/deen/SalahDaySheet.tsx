import { useRouter } from 'expo-router';
import { formatDate } from '@/core/dates';
import { PRAYERS, salahDay, statusLabel } from '@/core/salah';
import type { DateStr } from '@/core/types';
import { useTable } from '@/data/store';
import { Button } from '@/ui/Button';
import type { IconName } from '@/ui/Icon';
import { Badge, List, Row } from '@/ui/Screen';
import { Sheet } from '@/ui/Sheet';
import { prayerHue } from '@/ui/theme';

/** The five individual records behind one day. */
export function SalahDaySheet({ date, onClose }: { date: DateStr | null; onClose: () => void }) {
  const table = useTable('salah');
  const router = useRouter();
  const day = date ? salahDay(table, date) : {};
  return (
    <Sheet
      open={date != null}
      onClose={onClose}
      title={date ? formatDate(date, { weekday: true }) : ''}
      footer={
        <Button
          label="Change this day"
          icon="pencil-simple"
          onPress={() => {
            onClose();
            router.push({ pathname: '/deen/salah', params: { date: date! } });
          }}
        />
      }>
      <List>
        {PRAYERS.map((p) => (
          <Row
            key={p.id}
            left={<Badge icon={prayerHue[p.id].icon as IconName} hue={prayerHue[p.id]} size={40} />}
            title={p.name}
            value={statusLabel(day[p.id])}
          />
        ))}
      </List>
    </Sheet>
  );
}

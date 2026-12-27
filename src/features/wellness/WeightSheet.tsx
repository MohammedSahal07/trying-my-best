import { useState } from 'react';
import { saveProfile, useProfile } from '@/data/actions';
import { Button } from '@/ui/Button';
import { toast } from '@/ui/feedback';
import { NumberField, readNumber } from '@/ui/Field';
import { Sheet } from '@/ui/Sheet';
import { T } from '@/ui/T';

/** Body weight is only used for calorie estimates. */
export function WeightSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return open ? <Inner onClose={onClose} /> : null;
}

function Inner({ onClose }: { onClose: () => void }) {
  const { weightKg } = useProfile();
  const [text, setText] = useState(weightKg ? String(weightKg) : '');
  const n = readNumber(text);
  const wrong = n != null && (n < 20 || n > 400);
  return (
    <Sheet
      open
      onClose={onClose}
      title="Your body weight"
      footer={
        <>
          <Button
            label="Save weight"
            disabled={n == null || wrong}
            testID="save-weight"
            onPress={() => {
              saveProfile({ weightKg: n! });
              onClose();
              toast('Body weight saved.');
            }}
          />
          {weightKg ? (
            <Button
              kind="quiet"
              label="Remove my weight"
              onPress={() => {
                saveProfile({ weightKg: undefined });
                onClose();
                toast('Body weight removed.');
              }}
            />
          ) : null}
        </>
      }>
      <NumberField label="Weight" hideLabel big decimal unit="kg" value={text} onChange={setText} steps={1} testID="weight" />
      {wrong ? (
        <T v="small" role="alert" color="#B3261E">
          Enter a weight between 20 and 400 kg.
        </T>
      ) : null}
      <T v="small">Used only to estimate the calories of your workouts. It is stored with your private records.</T>
    </Sheet>
  );
}

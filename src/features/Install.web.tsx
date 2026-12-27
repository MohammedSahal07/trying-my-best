import { useSyncExternalStore } from 'react';
import { View } from 'react-native';
import { Button } from '@/ui/Button';
import { toast } from '@/ui/feedback';
import { Section } from '@/ui/Screen';
import { T } from '@/ui/T';

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/* Chrome and Edge tell the page when the app can be installed. The event comes early, so it is kept. */
let ready: InstallEvent | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  ready = e as InstallEvent;
  tell();
});
window.addEventListener('appinstalled', () => {
  ready = null;
  tell();
});

const installed = () =>
  window.matchMedia('(display-mode: standalone), (display-mode: window-controls-overlay)').matches ||
  (navigator as { standalone?: boolean }).standalone === true;

function stepsFor(): string[] {
  const ua = navigator.userAgent;
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (apple)
    return [
      'Open this page in Safari.',
      'Tap the Share button (a square with an arrow).',
      'Choose “Add to Home Screen”, then “Add”.',
    ];
  if (/Android/.test(ua)) return ['Open the browser menu (three dots).', 'Choose “Install app” or “Add to Home screen”.'];
  return [
    'Open this page in Chrome or Edge.',
    'Click the install button at the right end of the address bar.',
    'Choose “Install”.',
  ];
}

export function InstallHelp() {
  const event = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => ready
  );
  if (installed()) return null;
  return (
    <Section title="Use it like an app">
      <T>Install it to get its own icon and window. It also keeps your records safer than a normal browser tab.</T>
      {event ? (
        <Button
          kind="secondary"
          icon="download-simple"
          label="Install the app"
          onPress={() => {
            void event.prompt();
            void event.userChoice.then((c) => c.outcome === 'accepted' && toast('The app is being installed.'));
          }}
        />
      ) : (
        <View style={{ gap: 8 }}>
          {stepsFor().map((s, i) => (
            <View key={s} style={{ flexDirection: 'row', gap: 12 }}>
              <T v="label" tabular style={{ width: 16 }}>
                {i + 1}
              </T>
              <T style={{ flex: 1 }}>{s}</T>
            </View>
          ))}
        </View>
      )}
    </Section>
  );
}

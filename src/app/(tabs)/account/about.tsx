import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { CREDITS } from '@/library/credits';
import { Button } from '@/ui/Button';
import { Screen, Section } from '@/ui/Screen';
import { T } from '@/ui/T';

export default function About() {
  const router = useRouter();
  return (
    <Screen title="About this app" subtitle={`Version ${Constants.expoConfig?.version ?? '1.0.0'}`} back="/account">
      <Section title="What the numbers mean" gap={8}>
        <T>
          Every number comes from what you saved yourself. A day without an entry is called “Not recorded”. It is never counted as
          missed, avoided or zero.
        </T>
        <T>
          The Qada calculator is a personal counting tool. It is not a religious ruling. Please ask a scholar you trust about your
          own situation.
        </T>
        <T>Calories, nutrition and calories used are for general information. They are not medical advice.</T>
      </Section>
      <Section title="The built-in food list" gap={8}>
        <T>
          The list leaves out meat, restaurant food and branded products, because their halal status cannot be checked from here.
          It also leaves out alcohol, gelatine, shellfish and cheese made with rennet. You can add your own foods at any time.
        </T>
      </Section>
      <Section title="Sources and licences" gap={18}>
        {CREDITS.map((c) => (
          <View key={c.title} style={{ gap: 3, alignItems: 'flex-start' }}>
            <T v="h3">{c.title}</T>
            <T>{c.body}</T>
            {c.url || c.page ? (
              <Button
                kind="quiet"
                size="s"
                label={c.page ? 'See every photo and photographer' : 'Open the source'}
                style={{ paddingHorizontal: 0 }}
                onPress={() => (c.page ? router.push(c.page) : void Linking.openURL(c.url!))}
              />
            ) : null}
          </View>
        ))}
      </Section>
    </Screen>
  );
}

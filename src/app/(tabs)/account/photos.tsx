import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { PHOTO_LICENCES } from '@/library/credits';
import { Button } from '@/ui/Button';
import { ListScreen } from '@/ui/ListScreen';
import { Loading } from '@/ui/Loading';
import { Photo } from '@/ui/Photo';
import { Row } from '@/ui/Screen';
import { T } from '@/ui/T';

type Credit = { title: string; by: string; page: string; photos: string[] };

const LINK = { paddingHorizontal: 0 } as const;
const open = (url: string) => void Linking.openURL(url);

/** Names the photographer of every photo, as the Creative Commons licences ask. */
export default function PhotoCredits() {
  const [credits, setCredits] = useState<Credit[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    let live = true;
    import('@/library/photo-credits.json').then(
      (m) => live && setCredits(m.default as Credit[]),
      () => live && setFailed(true)
    );
    return () => {
      live = false;
    };
  }, [turn]);
  return (
    <ListScreen
      title="Photo credits"
      back="/account/about"
      data={credits ?? []}
      keyOf={(c) => c.page}
      renderItem={(c) => (
        <Row
          left={<Photo art={c.photos[0]} size={44} />}
          title={c.title || 'No title'}
          note={`Photo by ${c.by}`}
          label={`${c.title || 'No title'}. Photo by ${c.by}. Open the original`}
          onPress={() => open(c.page)}
        />
      )}
      intro={
        <View style={{ gap: 10, alignItems: 'flex-start', paddingBottom: 8 }}>
          <T>
            Every photo was cropped, made smaller and evened out in light. Small maker marks were removed. The photographers and
            Amazon have no link with this app.
          </T>
          <T>
            Photos marked Amazon.com come from Amazon Berkeley Objects, a collection made by Matthieu Guillaumin, Thomas
            Dideriksen, Kenan Deng, Himanshu Arora, Jasmine Collins and Jitendra Malik. Licence: {PHOTO_LICENCES.amazon.label}.
          </T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 18 }}>
            <Button
              kind="quiet"
              size="s"
              style={LINK}
              label="Open the collection"
              onPress={() => open(PHOTO_LICENCES.amazon.source)}
            />
            <Button kind="quiet" size="s" style={LINK} label="Read licence 4.0" onPress={() => open(PHOTO_LICENCES.amazon.url)} />
          </View>
          <T>
            All other photos were shared on Flickr by the people named below. Licence: {PHOTO_LICENCES.flickr.label}. Tap a photo
            to see the original.
          </T>
          <Button kind="quiet" size="s" style={LINK} label="Read licence 2.0" onPress={() => open(PHOTO_LICENCES.flickr.url)} />
        </View>
      }
      empty={
        <Loading
          what="The list of photographers"
          failed={failed}
          retry={() => {
            setFailed(false);
            setTurn((t) => t + 1);
          }}
        />
      }
    />
  );
}

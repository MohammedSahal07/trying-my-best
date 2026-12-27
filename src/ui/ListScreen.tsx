import type { Href } from 'expo-router';
import type { ReactElement, ReactNode } from 'react';
import { FlatList, View } from 'react-native';
import { IconButton } from './Button';
import { useInset, useLayout } from './layout';
import { KeyboardSpace, useGoBack } from './Screen';
import { T } from './T';
import { color } from './theme';

/** A screen that is one long list. Draws only the rows in view, so big libraries stay fast. */
export function ListScreen<I>({
  title,
  back,
  right,
  header,
  intro,
  data,
  renderItem,
  keyOf,
  empty,
  listKey,
  footer,
}: {
  title: string;
  back: Href;
  right?: ReactNode;
  /** Stays at the top, for example a search box. */
  header?: ReactElement;
  /** Scrolls away with the list, for longer text. */
  intro?: ReactElement;
  data: I[];
  renderItem: (item: I) => ReactElement;
  keyOf: (item: I) => string;
  empty: ReactElement;
  /** Change this to jump back to the top, for example when the search text changes. */
  listKey?: string;
  /** Sheets and anything else that belongs to the screen. */
  footer?: ReactNode;
}) {
  const inset = useInset();
  const { wide, compact } = useLayout();
  const goBack = useGoBack(back);
  const side = compact ? 18 : 32;
  const frame = { width: '100%', maxWidth: 720 + side * 2, marginHorizontal: 'auto', paddingHorizontal: side } as const;
  return (
    <KeyboardSpace>
      <View style={{ paddingTop: inset('top', wide ? 30 : 10) }}>
        <View style={[frame, { gap: 14, paddingBottom: 12 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: 12 }}>
            <IconButton icon="caret-left" label="Back" onPress={goBack} bg={color.wash} iconSize={20} weight="bold" />
            <T v="h2" heading={1} style={{ flex: 1 }}>
              {title}
            </T>
            {right}
          </View>
          {header}
        </View>
      </View>
      <FlatList
        key={listKey}
        data={data}
        keyExtractor={keyOf}
        renderItem={({ item }) => <View style={frame}>{renderItem(item)}</View>}
        ListHeaderComponent={intro ? <View style={frame}>{intro}</View> : undefined}
        ListEmptyComponent={<View style={[frame, { paddingTop: 12 }]}>{empty}</View>}
        ItemSeparatorComponent={() => (
          <View style={frame}>
            <View style={{ height: 1, backgroundColor: color.line }} />
          </View>
        )}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={16}
        windowSize={9}
        contentContainerStyle={{ paddingBottom: 40 }}
        style={{ flex: 1 }}
      />
      {footer}
    </KeyboardSpace>
  );
}

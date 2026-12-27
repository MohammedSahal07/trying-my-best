import { useLocalSearchParams, useRouter } from 'expo-router';
import { useDeferredValue, useMemo, useState } from 'react';
import { View } from 'react-native';
import type { ExerciseGroup } from '@/core/types';
import { CustomExerciseSheet } from '@/features/wellness/CustomExerciseSheet';
import { pick } from '@/features/wellness/pick';
import { ArtTile } from '@/features/wellness/Tile';
import { useWorkouts } from '@/features/wellness/useWellness';
import { groupLabel, GROUPS, searchExercises, useExercises, type Exercise } from '@/library/exercises';
import { POPULAR_EXERCISES, usualFirst } from '@/library/popular';
import { Button, IconButton } from '@/ui/Button';
import { ChipRow } from '@/ui/ChipRow';
import { toast } from '@/ui/feedback';
import { formatNumber, plural } from '@/ui/format';
import { useLayout } from '@/ui/layout';
import { ListScreen } from '@/ui/ListScreen';
import { Loading } from '@/ui/Loading';
import { Empty, Row, useGoBack } from '@/ui/Screen';
import { SearchField } from '@/ui/SearchField';
import { T } from '@/ui/T';
import { hue } from '@/ui/theme';

type Filter = ExerciseGroup | 'all' | 'recent' | 'mine';

export default function ExerciseLibrary() {
  const { compact } = useLayout();
  const params = useLocalSearchParams<{ pick?: string; group?: string }>();
  const picking = params.pick === '1';
  const router = useRouter();
  const goBack = useGoBack('/wellness/workouts/log');
  const { all, failed, retry } = useExercises();
  const workouts = useWorkouts();
  const [text, setText] = useState('');
  const [filter, setFilter] = useState<Filter>((params.group as ExerciseGroup) ?? 'all');
  const [adding, setAdding] = useState(false);
  const query = useDeferredValue(text);

  const recentIds = useMemo(
    () => [...new Set(workouts.flatMap((w) => w.items.map((i) => i.exerciseId)))].slice(0, 40),
    [workouts]
  );
  const shown = useMemo(() => {
    if (!all) return [];
    if (filter === 'recent') {
      const byId = new Map(all.map((e) => [e.id, e]));
      return searchExercises(
        recentIds.map((id) => byId.get(id)).filter((e): e is Exercise => e != null),
        query
      );
    }
    const list = filter === 'all' ? all : filter === 'mine' ? all.filter((e) => e.custom) : all.filter((e) => e.group === filter);
    if (!query && filter === 'all') return usualFirst(all, recentIds, POPULAR_EXERCISES);
    return searchExercises(list, query);
  }, [all, filter, query, recentIds]);

  const choose = (ex: Exercise) => {
    if (!picking) return router.push({ pathname: '/wellness/workouts/exercise/[id]', params: { id: ex.id } });
    pick(ex);
    toast(`${ex.name} added to your workout.`);
    goBack();
  };

  return (
    <ListScreen
      title={picking ? 'Choose an exercise' : 'Exercise library'}
      back="/wellness/workouts"
      right={
        <Button
          size="s"
          kind="secondary"
          icon="plus"
          label={compact ? 'Add own' : 'Add your own'}
          onPress={() => setAdding(true)}
          testID="add-own-exercise"
        />
      }
      header={
        <View style={{ gap: 12 }}>
          <SearchField value={text} onChange={setText} placeholder="Search exercises" testID="exercise-search" />
          <ChipRow
            label="Type"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All' },
              ...(recentIds.length ? [{ value: 'recent' as const, label: 'Recent' }] : []),
              ...(all?.some((e) => e.custom) ? [{ value: 'mine' as const, label: 'My own' }] : []),
              ...GROUPS.map((g) => ({ value: g.id, label: g.label })),
            ]}
          />
          {all ? <T v="small">{plural(shown.length, 'exercise')}</T> : null}
        </View>
      }
      listKey={`${filter}|${query}`}
      data={shown}
      keyOf={(e) => e.id}
      renderItem={(e) => (
        <Row
          left={<ArtTile art={e.art} />}
          title={e.name}
          note={[groupLabel(e.group), e.equipment, e.custom && 'Your own'].filter(Boolean).join(', ')}
          onPress={() => choose(e)}
          right={
            picking ? (
              <IconButton
                icon="info"
                label={`About ${e.name}`}
                onPress={() => router.push({ pathname: '/wellness/workouts/exercise/[id]', params: { id: e.id } })}
              />
            ) : undefined
          }
        />
      )}
      empty={
        <>
          {all ? (
            <Empty
              icon="magnifying-glass"
              hue={hue.workouts}
              title={query ? `Nothing found for “${query}”` : 'No exercises here yet'}
              body={`The library has ${formatNumber(all.length)} exercises, but it cannot have every one. You can add this one yourself.`}>
              <Button label="Add your own" icon="plus" onPress={() => setAdding(true)} />
            </Empty>
          ) : (
            <Loading what="The exercise library" failed={failed} retry={retry} />
          )}
        </>
      }
      footer={
        <CustomExerciseSheet open={adding} onClose={() => setAdding(false)} name={text} onSaved={(ex) => picking && choose(ex)} />
      }
    />
  );
}

import Storage from 'expo-sqlite/kv-store';

/** Small settings store for phones (kept in the app's private folder). */
export const kv = {
  get: (key: string): string | null => Storage.getItemSync(key),
  set: (key: string, value: string): void => Storage.setItemSync(key, value),
  remove: (key: string): void => {
    Storage.removeItemSync(key);
  },
};

import * as Crypto from 'expo-crypto';

export const newId = (prefix: string) => `${prefix}:${Crypto.randomUUID()}`;

import * as migration_20261212_222127_initial from './20261212_222127_initial';

export const migrations = [
  {
    up: migration_20261212_222127_initial.up,
    down: migration_20261212_222127_initial.down,
    name: '20261212_222127_initial'
  },
];

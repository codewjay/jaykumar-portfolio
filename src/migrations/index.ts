import * as migration_20261201_222717_initial from './20261201_222717_initial';
import * as migration_20261201_222800_seed from './20261201_222800_seed';

export const migrations = [
  {
    up: migration_20261201_222717_initial.up,
    down: migration_20261201_222717_initial.down,
    name: '20261201_222717_initial'
  },
  {
    up: migration_20261201_222800_seed.up,
    down: migration_20261201_222800_seed.down,
    name: '20261201_222800_seed'
  },
];

import * as migration_20261221_121649_initial from './20261221_121649_initial';

export const migrations = [
  {
    up: migration_20261221_121649_initial.up,
    down: migration_20261221_121649_initial.down,
    name: '20261221_121649_initial'
  },
];

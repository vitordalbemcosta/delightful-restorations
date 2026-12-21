import * as migration_20261221_121649_initial from './20261221_121649_initial';
import * as migration_20261221_132357_storage_prefix from './20261221_132357_storage_prefix';

export const migrations = [
  {
    up: migration_20261221_121649_initial.up,
    down: migration_20261221_121649_initial.down,
    name: '20261221_121649_initial',
  },
  {
    up: migration_20261221_132357_storage_prefix.up,
    down: migration_20261221_132357_storage_prefix.down,
    name: '20261221_132357_storage_prefix'
  },
];

import * as migration_20261221_121649_initial from './20261221_121649_initial';
import * as migration_20261221_132357_storage_prefix from './20261221_132357_storage_prefix';
import * as migration_20261221_211146_homepage_copy from './20261221_211146_homepage_copy';
import * as migration_20261221_211615_owner_contact from './20261221_211615_owner_contact';

export const migrations = [
  {
    up: migration_20261221_121649_initial.up,
    down: migration_20261221_121649_initial.down,
    name: '20261221_121649_initial',
  },
  {
    up: migration_20261221_132357_storage_prefix.up,
    down: migration_20261221_132357_storage_prefix.down,
    name: '20261221_132357_storage_prefix',
  },
  {
    up: migration_20261221_211146_homepage_copy.up,
    down: migration_20261221_211146_homepage_copy.down,
    name: '20261221_211146_homepage_copy',
  },
  {
    up: migration_20261221_211615_owner_contact.up,
    down: migration_20261221_211615_owner_contact.down,
    name: '20261221_211615_owner_contact'
  },
];

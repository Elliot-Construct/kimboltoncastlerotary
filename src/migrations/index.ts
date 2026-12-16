import * as migration_20261213_222738 from './20261213_222738';
import * as migration_20261214_002057 from './20261214_002057';
import * as migration_20261214_023500 from './20261214_023500';
import * as migration_20261216_022341_add_source_settings from './20261216_022341_add_source_settings';

export const migrations = [
  {
    up: migration_20261213_222738.up,
    down: migration_20261213_222738.down,
    name: '20261213_222738',
  },
  {
    up: migration_20261214_002057.up,
    down: migration_20261214_002057.down,
    name: '20261214_002057',
  },
  {
    up: migration_20261214_023500.up,
    down: migration_20261214_023500.down,
    name: '20261214_023500',
  },
  {
    up: migration_20261216_022341_add_source_settings.up,
    down: migration_20261216_022341_add_source_settings.down,
    name: '20261216_022341_add_source_settings'
  },
];

import * as migration_20261213_222738 from './20261213_222738';
import * as migration_20261214_002057 from './20261214_002057';

export const migrations = [
  {
    up: migration_20261213_222738.up,
    down: migration_20261213_222738.down,
    name: '20261213_222738',
  },
  {
    up: migration_20261214_002057.up,
    down: migration_20261214_002057.down,
    name: '20261214_002057'
  },
];

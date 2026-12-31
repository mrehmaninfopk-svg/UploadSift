import * as migration_20261229_123405_initial from './20261229_123405_initial';
import * as migration_20261230_135305_seo_editor from './20261230_135305_seo_editor';

export const migrations = [
  {
    up: migration_20261229_123405_initial.up,
    down: migration_20261229_123405_initial.down,
    name: '20261229_123405_initial',
  },
  {
    up: migration_20261230_135305_seo_editor.up,
    down: migration_20261230_135305_seo_editor.down,
    name: '20261230_135305_seo_editor'
  },
];

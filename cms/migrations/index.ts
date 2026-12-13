import * as migration_20261212_222127_initial from './20261212_222127_initial';
import * as migration_20261213_105511_naslovne_i_galerija from './20261213_105511_naslovne_i_galerija';
import * as migration_20261213_110621_tacka_na_mapi from './20261213_110621_tacka_na_mapi';
import * as migration_20261213_172000_uvoz_stari_sajt from './20261213_172000_uvoz_stari_sajt';

export const migrations = [
  {
    up: migration_20261212_222127_initial.up,
    down: migration_20261212_222127_initial.down,
    name: '20261212_222127_initial',
  },
  {
    up: migration_20261213_105511_naslovne_i_galerija.up,
    down: migration_20261213_105511_naslovne_i_galerija.down,
    name: '20261213_105511_naslovne_i_galerija',
  },
  {
    up: migration_20261213_110621_tacka_na_mapi.up,
    down: migration_20261213_110621_tacka_na_mapi.down,
    name: '20261213_110621_tacka_na_mapi'
  },
  {
    up: migration_20261213_172000_uvoz_stari_sajt.up,
    down: migration_20261213_172000_uvoz_stari_sajt.down,
    name: '20261213_172000_uvoz_stari_sajt',
  },
];

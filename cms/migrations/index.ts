import * as migration_20261212_222127_initial from './20261212_222127_initial';
import * as migration_20261213_105511_naslovne_i_galerija from './20261213_105511_naslovne_i_galerija';
import * as migration_20261213_110621_tacka_na_mapi from './20261213_110621_tacka_na_mapi';
import * as migration_20261213_172000_uvoz_stari_sajt from './20261213_172000_uvoz_stari_sajt';
import * as migration_20261213_190000_popravka_slika from './20261213_190000_popravka_slika';
import * as migration_20261213_200000_popravka_slika_2 from './20261213_200000_popravka_slika_2';
import * as migration_20261213_200500_brisanje_duplikata_bubanj from './20261213_200500_brisanje_duplikata_bubanj';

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
  {
    up: migration_20261213_190000_popravka_slika.up,
    down: migration_20261213_190000_popravka_slika.down,
    name: '20261213_190000_popravka_slika',
  },
  {
    up: migration_20261213_200000_popravka_slika_2.up,
    down: migration_20261213_200000_popravka_slika_2.down,
    name: '20261213_200000_popravka_slika_2',
  },
  {
    up: migration_20261213_200500_brisanje_duplikata_bubanj.up,
    down: migration_20261213_200500_brisanje_duplikata_bubanj.down,
    name: '20261213_200500_brisanje_duplikata_bubanj',
  },
];

import * as migration_20261201_222717_initial from './20261201_222717_initial';
import * as migration_20261201_222800_seed from './20261201_222800_seed';
import * as migration_20261202_053403_content_sections from './20261202_053403_content_sections';
import * as migration_20261202_053500_seed_content from './20261202_053500_seed_content';
import * as migration_20261202_144117_education from './20261202_144117_education';
import * as migration_20261202_144200_real_content from './20261202_144200_real_content';
import * as migration_20261202_160000_positioning from './20261202_160000_positioning';
import * as migration_20261202_163000_paynow_beta from './20261202_163000_paynow_beta';
import * as migration_20261204_092410_about_facts from './20261204_092410_about_facts';
import * as migration_20261204_092500_about_facts_seed from './20261204_092500_about_facts_seed';
import * as migration_20261204_100131_services_fit from './20261204_100131_services_fit';
import * as migration_20261204_100200_services_v2 from './20261204_100200_services_v2';
import * as migration_20261204_110000_services_more from './20261204_110000_services_more';

export const migrations = [
  {
    up: migration_20261201_222717_initial.up,
    down: migration_20261201_222717_initial.down,
    name: '20261201_222717_initial',
  },
  {
    up: migration_20261201_222800_seed.up,
    down: migration_20261201_222800_seed.down,
    name: '20261201_222800_seed',
  },
  {
    up: migration_20261202_053403_content_sections.up,
    down: migration_20261202_053403_content_sections.down,
    name: '20261202_053403_content_sections',
  },
  {
    up: migration_20261202_053500_seed_content.up,
    down: migration_20261202_053500_seed_content.down,
    name: '20261202_053500_seed_content',
  },
  {
    up: migration_20261202_144117_education.up,
    down: migration_20261202_144117_education.down,
    name: '20261202_144117_education',
  },
  {
    up: migration_20261202_144200_real_content.up,
    down: migration_20261202_144200_real_content.down,
    name: '20261202_144200_real_content',
  },
  {
    up: migration_20261202_160000_positioning.up,
    down: migration_20261202_160000_positioning.down,
    name: '20261202_160000_positioning',
  },
  {
    up: migration_20261202_163000_paynow_beta.up,
    down: migration_20261202_163000_paynow_beta.down,
    name: '20261202_163000_paynow_beta',
  },
  {
    up: migration_20261204_092410_about_facts.up,
    down: migration_20261204_092410_about_facts.down,
    name: '20261204_092410_about_facts',
  },
  {
    up: migration_20261204_092500_about_facts_seed.up,
    down: migration_20261204_092500_about_facts_seed.down,
    name: '20261204_092500_about_facts_seed',
  },
  {
    up: migration_20261204_100131_services_fit.up,
    down: migration_20261204_100131_services_fit.down,
    name: '20261204_100131_services_fit',
  },
  {
    up: migration_20261204_100200_services_v2.up,
    down: migration_20261204_100200_services_v2.down,
    name: '20261204_100200_services_v2',
  },
  {
    up: migration_20261204_110000_services_more.up,
    down: migration_20261204_110000_services_more.down,
    name: '20261204_110000_services_more',
  },
];

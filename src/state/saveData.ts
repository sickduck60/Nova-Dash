import { ytPlayables } from '../sdk/ytPlayables';
import type { TranslationDict } from '../i18n/translations';

export interface UpgradeLevels {
  hull: number;      // Max shield hits (0..4)
  fireRate: number;  // Weapon fire speed (0..5)
  magnet: number;    // Coin/XP magnet radius (0..4)
  spread: number;    // Multi-shot barrels (0..2)
}

export interface UpgradeSpec {
  key: keyof UpgradeLevels;
  titleKey: keyof TranslationDict;
  descKey: keyof TranslationDict;
  icon: string;
  accent: number;
  maxLevel: number;
  baseCost: number;
  costStep: number;
}

export const UPGRADE_SPECS: UpgradeSpec[] = [
  {
    key: 'hull',
    titleKey: 'hullTitle',
    descKey: 'hullDesc',
    icon: 'icon-shield',
    accent: 0xe5e5e5,
    maxLevel: 4,
    baseCost: 60,
    costStep: 70,
  },
  {
    key: 'fireRate',
    titleKey: 'fireRateTitle',
    descKey: 'fireRateDesc',
    icon: 'icon-bolt',
    accent: 0xd4d4d8,
    maxLevel: 5,
    baseCost: 50,
    costStep: 60,
  },
  {
    key: 'magnet',
    titleKey: 'magnetTitle',
    descKey: 'magnetDesc',
    icon: 'icon-magnet',
    accent: 0xf472b6,
    maxLevel: 4,
    baseCost: 45,
    costStep: 55,
  },
  {
    key: 'spread',
    titleKey: 'spreadTitle',
    descKey: 'spreadDesc',
    icon: 'icon-barrel',
    accent: 0xa855f7,
    maxLevel: 2,
    baseCost: 150,
    costStep: 200,
  },
];

export function getUpgradeCost(spec: UpgradeSpec, level: number): number {
  return spec.baseCost + level * spec.costStep;
}

export function countAffordableUpgrades(save: PlayerSaveData): number {
  let count = 0;
  for (const spec of UPGRADE_SPECS) {
    const lv = save.upgrades[spec.key];
    if (lv < spec.maxLevel && save.coins >= getUpgradeCost(spec, lv)) {
      count += 1;
    }
  }
  return count;
}

export interface PlayerSaveData {
  highScore: number;
  highestSector: number;
  coins: number;
  upgrades: UpgradeLevels;
  mutedByUser: boolean;
}

const DEFAULT_SAVE: PlayerSaveData = {
  highScore: 0,
  highestSector: 1,
  coins: 0,
  upgrades: {
    hull: 0,
    fireRate: 0,
    magnet: 0,
    spread: 0,
  },
  mutedByUser: false,
};

class SaveManager {
  private data: PlayerSaveData = structuredClone(DEFAULT_SAVE);

  public async load(): Promise<PlayerSaveData> {
    const raw = await ytPlayables.loadData();
    if (!raw) {
      this.data = structuredClone(DEFAULT_SAVE);
      return this.data;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<PlayerSaveData>;
      this.data = {
        highScore: typeof parsed.highScore === 'number' ? parsed.highScore : 0,
        highestSector:
          typeof parsed.highestSector === 'number' ? Math.max(1, parsed.highestSector) : 1,
        coins: typeof parsed.coins === 'number' ? Math.max(0, parsed.coins) : 0,
        mutedByUser: Boolean(parsed.mutedByUser),
        upgrades: {
          hull: clampInt(parsed.upgrades?.hull, 0, 4),
          fireRate: clampInt(parsed.upgrades?.fireRate, 0, 5),
          magnet: clampInt(parsed.upgrades?.magnet, 0, 4),
          spread: clampInt(parsed.upgrades?.spread, 0, 2),
        },
      };
    } catch {
      this.data = structuredClone(DEFAULT_SAVE);
    }

    return this.data;
  }

  public get(): PlayerSaveData {
    return this.data;
  }

  public async persist(): Promise<void> {
    await ytPlayables.saveData(JSON.stringify(this.data));
  }
}

function clampInt(val: unknown, min: number, max: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return min;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

export const saveManager = new SaveManager();

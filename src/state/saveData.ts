import { ytPlayables } from '../sdk/ytPlayables';

export interface UpgradeLevels {
  hull: number;      // Max shield hits (0..4)
  fireRate: number;  // Weapon fire speed (0..5)
  magnet: number;    // Coin/XP magnet radius (0..4)
  spread: number;    // Multi-shot barrels (0..2)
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

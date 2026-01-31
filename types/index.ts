export type Job =
  | 'DEFENDER'
  | 'PALADIN'
  | 'WARRIOR'
  | 'ROGUE'
  | 'ARCHER'
  | 'MAGE'
  | 'BARD'
  | 'WARLOCK'
  | 'PRIEST'
  | 'CLERIC';

export type Side = 'player' | 'enemy';
export type Category = 'TANK' | 'DPS' | 'SUPPORT' | 'HEALER';
export type Rarity = 1 | 2 | 3 | 4 | 5;
export type Target = 'FRONT' | 'REAR' | 'ALL' | 'WEAKEST';
export type Effect = 'DAMAGE' | 'HEAL' | 'BUFF' | 'DEBUFF';

export interface Stats {
  hp: number;
  atk: number;
  def: number;
  spd: number;
  crt: number;
  hit: number;
}

export interface Skill {
  id: string;
  name: string;
  target: Target;
  effect: Effect;
  value: number;
  cooldown: number;
  duration?: number;
}

export interface Card {
  id: string;
  name: string;
  job: Job;
  category: Category;
  rarity: Rarity;
  stats: Stats;
  skill: Skill;
  image: string;
}

export interface BattleCard extends Card {
  position: number;
  side: Side;
  currentHp: number;
  attackCooldown: number;
  isDead: boolean;
  baseStats: Stats;
  statusEffects: Skill[];
}

export interface Arrow {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  isAOE: boolean;
}

export interface BattleState {
  playerCards: BattleCard[];
  enemyCards: BattleCard[];
  isRunning: boolean;
  winner: 'player' | 'enemy' | 'draw' | null;
  battleSpeed: number;
}

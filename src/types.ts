export type GameStage =
  | 'loading'
  | 'opening'
  | 'play'
  | 'paused'
  | 'ad'
  | 'win'
  | 'overflow'
  | 'timeout'
  | 'help'
  | 'restart';

export type BoosterId = 'back' | 'match' | 'mix';
export type BoosterStock = Record<BoosterId, number>;
export type TrayItem = { id: number; k: number };
export type FlightInfo = {
  x: number;
  y: number;
  q: unknown;
  scale: number;
  id: number;
  k: number;
  index: number;
  matched: boolean;
};

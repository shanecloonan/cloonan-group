/**
 * Every single-player game the session API is allowed to resolve.
 * The key is the game's own id so a missing module fails typecheck.
 */

import type { Game, GameId } from "./types";
import { andarBaharGame } from "./andar-bahar";
import { baccaratGame } from "./baccarat";
import { blackjackGame } from "./blackjack";
import { caribbeanStudGame } from "./caribbean-stud";
import { casinoHoldemGame } from "./casino-holdem";
import { casinoWarGame } from "./casino-war";
import { chuckALuckGame } from "./chuck-a-luck";
import { coinflipGame } from "./coinflip";
import { crapsGame } from "./craps";
import { crashGame } from "./crash";
import { diceGame } from "./dice";
import { dragonTigerGame } from "./dragon-tiger";
import { hiloGame } from "./hilo";
import { kenoGame } from "./keno";
import { letItRideGame } from "./let-it-ride";
import { minesGame } from "./mines";
import { mississippiStudGame } from "./mississippi-stud";
import { plinkoGame } from "./plinko";
import { pokerGame } from "./poker";
import { redDogGame } from "./red-dog";
import { rouletteGame } from "./roulette";
import { sicBoGame } from "./sic-bo";
import { slotsGame } from "./slots";
import { teenPattiGame } from "./teen-patti";
import { threeCardPokerGame } from "./three-card-poker";
import { trenteEtQuaranteGame } from "./trente-et-quarante";
import { ultimateTexasHoldemGame } from "./ultimate-texas-holdem";
import { videoPokerGame } from "./video-poker";
import { wheelGame } from "./wheel";

// Each module has its own action type. The session API dispatches by id.
export const CASINO_GAMES: Record<GameId, Game<any, any>> = {
  blackjack: blackjackGame,
  baccarat: baccaratGame,
  coinflip: coinflipGame,
  dice: diceGame,
  crash: crashGame,
  roulette: rouletteGame,
  plinko: plinkoGame,
  slots: slotsGame,
  mines: minesGame,
  hilo: hiloGame,
  poker: pokerGame,
  "video-poker": videoPokerGame,
  keno: kenoGame,
  wheel: wheelGame,
  "sic-bo": sicBoGame,
  "dragon-tiger": dragonTigerGame,
  "casino-war": casinoWarGame,
  "red-dog": redDogGame,
  "three-card-poker": threeCardPokerGame,
  "andar-bahar": andarBaharGame,
  "caribbean-stud": caribbeanStudGame,
  "casino-holdem": casinoHoldemGame,
  "let-it-ride": letItRideGame,
  "mississippi-stud": mississippiStudGame,
  "chuck-a-luck": chuckALuckGame,
  "ultimate-texas-holdem": ultimateTexasHoldemGame,
  craps: crapsGame,
  "teen-patti": teenPattiGame,
  "trente-et-quarante": trenteEtQuaranteGame,
};

export function casinoGame(id: string): Game<any, any> | null {
  if (Object.prototype.hasOwnProperty.call(CASINO_GAMES, id)) {
    return CASINO_GAMES[id as GameId];
  }
  return null;
}

// 게임 관련 타입 정의

// 카드 무늬 타입
export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';

// 카드 랭크 타입
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

// 카드 인터페이스
export interface Card {
  suit: Suit;
  rank: Rank;
  value: number; // 계산된 값 (A는 1 또는 11)
}

// 게임 상태 타입
export type GameState = 'waiting' | 'dealing' | 'player-turn' | 'dealer-turn' | 'game-over';

// 게임 결과 타입
export type GameResult = 'player-win' | 'dealer-win' | 'push' | 'player-blackjack' | 'dealer-blackjack';

// 플레이어 타입
export type Player = 'player' | 'dealer';

// 게임 컨텍스트 인터페이스
export interface GameContext {
  gameState: GameState;
  gameResult: GameResult | null;
  dealerHiddenCard: boolean;
  deckCount: number;
}
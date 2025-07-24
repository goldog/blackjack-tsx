import { Deck } from '@/models/Deck';
import { Hand } from '@/models/Hand';
import { CardCalculator } from './CardCalculator';
import type { GameState, GameResult } from '@/types/game';

/**
 * 게임 엔진 클래스
 * 블랙잭 게임의 핵심 로직을 관리합니다.
 */
export class GameEngine {
  private deck: Deck;
  private playerHand: Hand;
  private dealerHand: Hand;
  private gameState: GameState;
  private gameResult: GameResult | null;

  constructor() {
    this.deck = new Deck();
    this.playerHand = new Hand();
    this.dealerHand = new Hand();
    this.gameState = 'waiting';
    this.gameResult = null;
  }

  /**
   * 새 게임을 시작합니다.
   */
  startNewGame(): void {
    this.resetHands();
    this.gameState = 'dealing';
    this.gameResult = null;

    // 초기 카드 딜링 (플레이어 1장, 딜러 1장, 플레이어 1장, 딜러 1장)
    this.dealInitialCards();

    // 블랙잭 체크
    if (this.checkForBlackjack()) {
      this.gameState = 'game-over';
    } else {
      this.gameState = 'player-turn';
    }
  }

  /**
   * 플레이어가 히트를 선택합니다.
   */
  playerHit(): void {
    if (this.gameState !== 'player-turn') return;

    const card = this.deck.dealCard();
    if (card) {
      this.playerHand.addCard(card);

      if (this.playerHand.isBust()) {
        this.gameResult = 'dealer-win';
        this.gameState = 'game-over';
      }
    }
  }

  /**
   * 플레이어가 스탠드를 선택합니다.
   */
  playerStand(): void {
    if (this.gameState !== 'player-turn') return;

    this.gameState = 'dealer-turn';
    this.dealerPlay();
  }

  /**
   * 딜러의 턴을 진행합니다.
   */
  dealerPlay(): void {
    // 딜러는 17 미만이면 계속 히트
    while (this.dealerHand.getValue() < 17) {
      const card = this.deck.dealCard();
      if (card) {
        this.dealerHand.addCard(card);
      }
    }

    this.determineWinner();
    this.gameState = 'game-over';
  }

  /**
   * 승자를 결정합니다.
   */
  determineWinner(): void {
    const playerValue = this.playerHand.getValue();
    const dealerValue = this.dealerHand.getValue();

    if (this.dealerHand.isBust()) {
      this.gameResult = 'player-win';
    } else if (playerValue > dealerValue) {
      this.gameResult = 'player-win';
    } else if (dealerValue > playerValue) {
      this.gameResult = 'dealer-win';
    } else {
      this.gameResult = 'push';
    }
  }

  /**
   * 새 라운드를 시작합니다 (같은 덱 사용).
   */
  resetRound(): void {
    this.resetHands();
    this.startNewGame();
  }

  // Getter 메서드들
  getDeck(): Deck { return this.deck; }
  getPlayerHand(): Hand { return this.playerHand; }
  getDealerHand(): Hand { return this.dealerHand; }
  getGameState(): GameState { return this.gameState; }
  getGameResult(): GameResult | null { return this.gameResult; }

  /**
   * 핸드를 초기화합니다.
   */
  private resetHands(): void {
    this.playerHand.clear();
    this.dealerHand.clear();
  }

  /**
   * 초기 카드를 딜링합니다.
   */
  private dealInitialCards(): void {
    // 플레이어 2장, 딜러 2장
    for (let i = 0; i < 2; i++) {
      const playerCard = this.deck.dealCard();
      const dealerCard = this.deck.dealCard();
      
      if (playerCard) this.playerHand.addCard(playerCard);
      if (dealerCard) this.dealerHand.addCard(dealerCard);
    }
  }

  /**
   * 블랙잭을 체크합니다.
   */
  private checkForBlackjack(): boolean {
    const playerBlackjack = this.playerHand.isBlackjack();
    const dealerBlackjack = this.dealerHand.isBlackjack();

    if (playerBlackjack && dealerBlackjack) {
      this.gameResult = 'push';
      return true;
    } else if (playerBlackjack) {
      this.gameResult = 'player-blackjack';
      return true;
    } else if (dealerBlackjack) {
      this.gameResult = 'dealer-blackjack';
      return true;
    }

    return false;
  }
}
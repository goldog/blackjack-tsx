import { Deck } from '@/models/Deck';
import { Hand } from '@/models/Hand';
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
   * 요구사항 1.2, 1.3: 플레이어가 "히트"를 선택하면 추가 카드를 받고, 21 초과 시 버스트 처리
   */
  playerHit(): void {
    if (this.gameState !== 'player-turn') {
      throw new Error('플레이어 턴이 아닙니다.');
    }

    const card = this.deck.dealCard();
    if (!card) {
      throw new Error('덱에서 카드를 가져올 수 없습니다.');
    }

    this.playerHand.addCard(card);

    // 요구사항 1.4: 플레이어 핸드가 21 초과 시 버스트로 라운드 종료
    if (this.playerHand.isBust()) {
      this.gameResult = 'dealer-win';
      this.gameState = 'game-over';
    }
  }

  /**
   * 플레이어가 스탠드를 선택합니다.
   * 요구사항 1.5: 플레이어가 "스탠드"를 선택하면 CPU 차례로 진행
   */
  playerStand(): void {
    if (this.gameState !== 'player-turn') {
      throw new Error('플레이어 턴이 아닙니다.');
    }

    this.gameState = 'dealer-turn';
    this.dealerPlay();
  }

  /**
   * 딜러의 턴을 진행합니다.
   * 요구사항 2.1: CPU 차례에서 숨겨진 카드 공개
   * 요구사항 2.2: CPU 핸드가 17 미만이면 자동으로 히트
   * 요구사항 2.3: CPU 핸드가 17 이상이면 스탠드
   * 요구사항 2.4: CPU 핸드가 21 초과 시 버스트 선언
   */
  dealerPlay(): void {
    // 딜러는 17 미만이면 계속 히트
    while (this.dealerHand.getValue() < 17) {
      const card = this.deck.dealCard();
      if (!card) {
        throw new Error('딜러 턴에서 덱에서 카드를 가져올 수 없습니다.');
      }
      this.dealerHand.addCard(card);
    }

    this.determineWinner();
    this.gameState = 'game-over';
  }

  /**
   * 승자를 결정합니다.
   * 게임 결과 판정 로직을 구현합니다.
   * 요구사항 5.1, 5.2, 5.3, 5.4: 승자 결정 및 블랙잭/푸시 처리
   */
  determineWinner(): void {
    const playerValue = this.playerHand.getValue();
    const dealerValue = this.dealerHand.getValue();
    const playerBlackjack = this.playerHand.isBlackjack();
    const dealerBlackjack = this.dealerHand.isBlackjack();

    // 플레이어가 이미 버스트한 경우는 playerHit에서 처리됨
    if (this.playerHand.isBust()) {
      this.gameResult = 'dealer-win';
      return;
    }

    // 딜러가 버스트한 경우
    if (this.dealerHand.isBust()) {
      this.gameResult = 'player-win';
      return;
    }

    // 요구사항 5.3, 5.4: 블랙잭 처리
    if (playerBlackjack && dealerBlackjack) {
      // 둘 다 블랙잭인 경우 무승부
      this.gameResult = 'push';
    } else if (playerBlackjack) {
      // 플레이어만 블랙잭인 경우 플레이어 승리
      this.gameResult = 'player-blackjack';
    } else if (dealerBlackjack) {
      // 딜러만 블랙잭인 경우 딜러 승리
      this.gameResult = 'dealer-blackjack';
    } else {
      // 둘 다 블랙잭이 아닌 경우 값 비교
      if (playerValue > dealerValue) {
        this.gameResult = 'player-win';
      } else if (dealerValue > playerValue) {
        this.gameResult = 'dealer-win';
      } else {
        // 요구사항 5.2: 같은 핸드 값일 때 푸시(무승부) 선언
        this.gameResult = 'push';
      }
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
   * 게임이 진행 중인지 확인합니다.
   */
  isGameInProgress(): boolean {
    return this.gameState === 'player-turn' || this.gameState === 'dealer-turn';
  }

  /**
   * 게임이 종료되었는지 확인합니다.
   */
  isGameOver(): boolean {
    return this.gameState === 'game-over';
  }

  /**
   * 플레이어가 액션을 취할 수 있는지 확인합니다.
   */
  canPlayerAct(): boolean {
    return this.gameState === 'player-turn';
  }

  /**
   * 딜러의 숨겨진 카드가 공개되어야 하는지 확인합니다.
   * 요구사항 2.1: CPU 차례일 때 숨겨진 카드 공개
   */
  shouldRevealDealerCard(): boolean {
    return this.gameState === 'dealer-turn' || this.gameState === 'game-over';
  }

  /**
   * 게임 상태 정보를 반환합니다.
   */
  getGameInfo(): {
    playerValue: number;
    dealerValue: number;
    playerCardCount: number;
    dealerCardCount: number;
    remainingCards: number;
    canHit: boolean;
    canStand: boolean;
  } {
    return {
      playerValue: this.playerHand.getValue(),
      dealerValue: this.dealerHand.getValue(),
      playerCardCount: this.playerHand.getCardCount(),
      dealerCardCount: this.dealerHand.getCardCount(),
      remainingCards: this.deck.getRemainingCount(),
      canHit: this.canPlayerAct() && !this.playerHand.isBust(),
      canStand: this.canPlayerAct()
    };
  }

  /**
   * 게임 결과에 대한 상세 정보를 반환합니다.
   */
  getGameResultInfo(): {
    result: GameResult | null;
    message: string;
    playerFinalValue: number;
    dealerFinalValue: number;
  } {
    const playerValue = this.playerHand.getValue();
    const dealerValue = this.dealerHand.getValue();

    let message = '';

    switch (this.gameResult) {
      case 'player-win':
        message = '플레이어 승리!';
        break;
      case 'dealer-win':
        message = '딜러 승리!';
        break;
      case 'player-blackjack':
        message = '플레이어 블랙잭! 플레이어 승리!';
        break;
      case 'dealer-blackjack':
        message = '딜러 블랙잭! 딜러 승리!';
        break;
      case 'push':
        message = '무승부 (푸시)!';
        break;
      default:
        message = '게임 진행 중...';
    }

    return {
      result: this.gameResult,
      message,
      playerFinalValue: playerValue,
      dealerFinalValue: dealerValue
    };
  }

  /**
   * 핸드를 초기화합니다.
   */
  private resetHands(): void {
    this.playerHand.clear();
    this.dealerHand.clear();
  }

  /**
   * 초기 카드를 딜링합니다.
   * 요구사항 1.1: 게임 시작 시 플레이어와 CPU 모두에게 두 장의 카드 분배
   */
  private dealInitialCards(): void {
    // 플레이어 2장, 딜러 2장
    for (let i = 0; i < 2; i++) {
      const playerCard = this.deck.dealCard();
      const dealerCard = this.deck.dealCard();

      if (!playerCard || !dealerCard) {
        throw new Error('초기 카드 딜링 중 오류가 발생했습니다.');
      }

      this.playerHand.addCard(playerCard);
      this.dealerHand.addCard(dealerCard);
    }
  }

  /**
   * 초기 딜링 후 블랙잭을 체크합니다.
   * 요구사항 5.3, 5.4: 블랙잭 감지 및 결과 처리
   */
  private checkForBlackjack(): boolean {
    const playerBlackjack = this.playerHand.isBlackjack();
    const dealerBlackjack = this.dealerHand.isBlackjack();

    if (playerBlackjack && dealerBlackjack) {
      // 둘 다 블랙잭인 경우 무승부
      this.gameResult = 'push';
      return true;
    } else if (playerBlackjack) {
      // 플레이어만 블랙잭인 경우 플레이어 승리
      this.gameResult = 'player-blackjack';
      return true;
    } else if (dealerBlackjack) {
      // 딜러만 블랙잭인 경우 딜러 승리
      this.gameResult = 'dealer-blackjack';
      return true;
    }

    return false;
  }
}
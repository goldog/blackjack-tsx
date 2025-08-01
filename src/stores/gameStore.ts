import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { Deck } from '@/models/Deck';
import { Hand } from '@/models/Hand';
import { GameEngine } from '@/services/GameEngine';
import type { GameState, GameResult } from '@/types/game';

/**
 * 블랙잭 게임 상태 관리 스토어
 */
export const useGameStore = defineStore('game', () => {
  // 게임 엔진 인스턴스
  const gameEngine = new GameEngine();

  // 반응형 상태
  const gameState = ref<GameState>('waiting');
  const gameResult = ref<GameResult | null>(null);
  const dealerHiddenCard = ref(true);

  // 반응형 상태로 직접 관리
  const deck = ref(gameEngine.getDeck());
  const playerHand = ref(gameEngine.getPlayerHand());
  const dealerHand = ref(gameEngine.getDealerHand());
  const deckCount = computed(() => deck.value.getRemainingCount());

  // 게임 상태 확인 계산된 속성들
  const isPlayerTurn = computed(() => gameState.value === 'player-turn');
  const isGameOver = computed(() => gameState.value === 'game-over');
  const isWaiting = computed(() => gameState.value === 'waiting');
  const isDealerTurn = computed(() => gameState.value === 'dealer-turn');
  const isDealing = computed(() => gameState.value === 'dealing');

  // 게임 정보 계산된 속성들
  const playerValue = computed(() => playerHand.value.getValue());
  const dealerValue = computed(() => dealerHand.value.getValue());
  const playerCardCount = computed(() => playerHand.value.getCardCount());
  const dealerCardCount = computed(() => dealerHand.value.getCardCount());
  
  // 게임 상태 확인
  const canHit = computed(() => gameEngine.canPlayerAct() && !playerHand.value.isBust());
  const canStand = computed(() => gameEngine.canPlayerAct() && gameState.value === 'player-turn');
  const shouldRevealDealerCard = computed(() => gameEngine.shouldRevealDealerCard());
  
  // 핸드 상태 확인
  const playerHasBlackjack = computed(() => playerHand.value.isBlackjack());
  const dealerHasBlackjack = computed(() => dealerHand.value.isBlackjack());
  const playerIsBust = computed(() => playerHand.value.isBust());
  const dealerIsBust = computed(() => dealerHand.value.isBust());

  // 액션 메서드들
  
  /**
   * 새 게임을 시작합니다.
   */
  const startNewGame = () => {
    gameEngine.startNewGame();
    updateStateFromEngine();
    dealerHiddenCard.value = true;
  };

  /**
   * 플레이어가 히트를 선택합니다.
   * 요구사항 1.3: 플레이어가 "히트"를 선택하면 추가 카드 받음
   */
  const hit = () => {
    if (!canHit.value) {
      console.warn('현재 히트할 수 없는 상태입니다.');
      return;
    }
    
    try {
      gameEngine.playerHit();
      updateStateFromEngine();
    } catch (error) {
      console.error('히트 중 오류 발생:', error);
    }
  };

  /**
   * 플레이어가 스탠드를 선택합니다.
   * 요구사항 1.5: 플레이어가 "스탠드"를 선택하면 CPU 차례로 진행
   */
  const stand = () => {
    if (!canStand.value) {
      console.warn('현재 스탠드할 수 없는 상태입니다.');
      return;
    }
    
    try {
      gameEngine.playerStand();
      updateStateFromEngine();
      dealerHiddenCard.value = false; // 딜러 카드 공개
    } catch (error) {
      console.error('스탠드 중 오류 발생:', error);
    }
  };

  /**
   * 새 라운드를 시작합니다.
   * 요구사항 5.6: 새 라운드 시 같은 덱 계속 사용
   */
  const newRound = () => {
    try {
      gameEngine.resetRound();
      updateStateFromEngine();
      dealerHiddenCard.value = true;
    } catch (error) {
      console.error('새 라운드 시작 중 오류 발생:', error);
    }
  };

  /**
   * 게임을 완전히 리셋합니다 (새 덱 포함).
   */
  const resetGame = () => {
    try {
      // 새 게임 엔진 인스턴스 생성 (새 덱)
      const newEngine = new GameEngine();
      Object.setPrototypeOf(gameEngine, Object.getPrototypeOf(newEngine));
      Object.assign(gameEngine, newEngine);
      
      updateStateFromEngine();
      dealerHiddenCard.value = true;
    } catch (error) {
      console.error('게임 리셋 중 오류 발생:', error);
    }
  };

  /**
   * 게임 엔진의 상태를 스토어 상태에 동기화합니다.
   */
  const updateStateFromEngine = () => {
    gameState.value = gameEngine.getGameState();
    gameResult.value = gameEngine.getGameResult();
    // 반응형 상태 업데이트
    deck.value = gameEngine.getDeck();
    playerHand.value = gameEngine.getPlayerHand();
    dealerHand.value = gameEngine.getDealerHand();
  };

  /**
   * 게임 결과 메시지를 반환합니다.
   * 요구사항 5.1: 승자 결정 및 표시
   */
  const getResultMessage = computed(() => {
    switch (gameResult.value) {
      case 'player-win':
        return '플레이어 승리!';
      case 'dealer-win':
        return '딜러 승리!';
      case 'push':
        return '무승부 (푸시)!';
      case 'player-blackjack':
        return '플레이어 블랙잭! 플레이어 승리!';
      case 'dealer-blackjack':
        return '딜러 블랙잭! 딜러 승리!';
      default:
        return '';
    }
  });

  /**
   * 현재 게임 상태에 대한 상세 정보를 반환합니다.
   */
  const getGameInfo = computed(() => {
    return gameEngine.getGameInfo();
  });

  /**
   * 게임 결과에 대한 상세 정보를 반환합니다.
   */
  const getGameResultInfo = computed(() => {
    return gameEngine.getGameResultInfo();
  });

  /**
   * 딜러 카드 표시 여부를 결정합니다.
   * 요구사항 2.1: CPU 차례일 때 숨겨진 카드 공개
   */
  const getDealerCards = computed(() => {
    const cards = dealerHand.value.getCards();
    if (dealerHiddenCard.value && cards.length > 0) {
      // 첫 번째 카드만 표시, 두 번째 카드는 숨김
      return [cards[0]];
    }
    return cards;
  });

  /**
   * 딜러의 표시 가능한 값을 반환합니다.
   */
  const getDealerDisplayValue = computed(() => {
    if (dealerHiddenCard.value) {
      const visibleCards = getDealerCards.value;
      if (visibleCards.length > 0) {
        return visibleCards[0].value;
      }
      return 0;
    }
    return dealerValue.value;
  });

  // 게임 진행 상태 확인
  const isGameInProgress = computed(() => {
    return gameState.value === 'player-turn' || gameState.value === 'dealer-turn';
  });

  return {
    // 상태
    gameState,
    gameResult,
    dealerHiddenCard,
    
    // 기본 계산된 속성
    deck,
    playerHand,
    dealerHand,
    deckCount,
    
    // 게임 상태 확인
    isPlayerTurn,
    isGameOver,
    isWaiting,
    isDealerTurn,
    isDealing,
    isGameInProgress,
    
    // 게임 정보
    playerValue,
    dealerValue,
    playerCardCount,
    dealerCardCount,
    
    // 액션 가능 여부
    canHit,
    canStand,
    shouldRevealDealerCard,
    
    // 핸드 상태
    playerHasBlackjack,
    dealerHasBlackjack,
    playerIsBust,
    dealerIsBust,
    
    // 게임 정보 및 결과
    getResultMessage,
    getGameInfo,
    getGameResultInfo,
    getDealerCards,
    getDealerDisplayValue,
    
    // 액션
    startNewGame,
    hit,
    stand,
    newRound,
    resetGame
  };
});
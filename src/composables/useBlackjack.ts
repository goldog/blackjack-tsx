import { computed } from 'vue';
import { useGameStore } from '@/stores/gameStore';

/**
 * 블랙잭 게임 로직을 위한 Vue 컴포저블
 * 게임 스토어와 연결하여 게임 상태 및 액션을 제공합니다.
 */
export function useBlackjack() {
  // 게임 스토어 인스턴스
  const gameStore = useGameStore();

  // 게임 상태
  const gameState = computed(() => gameStore.gameState);
  const gameResult = computed(() => gameStore.gameResult);
  const isGameOver = computed(() => gameStore.isGameOver);
  const isPlayerTurn = computed(() => gameStore.isPlayerTurn);
  const isWaiting = computed(() => gameStore.isWaiting);

  // 플레이어 정보
  const playerHand = computed(() => gameStore.playerHand);
  const playerValue = computed(() => gameStore.playerValue);
  const playerCardCount = computed(() => gameStore.playerCardCount);
  const playerHasBlackjack = computed(() => gameStore.playerHasBlackjack);
  const playerIsBust = computed(() => gameStore.playerIsBust);

  // 딜러 정보
  const dealerHand = computed(() => gameStore.dealerHand);
  const dealerValue = computed(() => gameStore.dealerValue);
  const dealerCardCount = computed(() => gameStore.dealerCardCount);
  const dealerHasBlackjack = computed(() => gameStore.dealerHasBlackjack);
  const dealerIsBust = computed(() => gameStore.dealerIsBust);
  const dealerCards = computed(() => gameStore.getDealerCards);
  const dealerDisplayValue = computed(() => gameStore.getDealerDisplayValue);

  // 덱 정보
  const deckCount = computed(() => gameStore.deckCount);

  // 액션 가능 여부
  const canHit = computed(() => gameStore.canHit);
  const canStand = computed(() => gameStore.canStand);

  // 게임 결과 메시지
  const resultMessage = computed(() => gameStore.getResultMessage);

  // 게임 액션들
  
  /**
   * 새 게임을 시작합니다.
   * 요구사항 1.1: 게임 시작 시 플레이어와 CPU 모두에게 두 장의 카드 분배
   */
  const startNewGame = () => {
    gameStore.startNewGame();
  };

  /**
   * 플레이어가 히트를 선택합니다.
   * 요구사항 1.3: 플레이어가 "히트"를 선택하면 추가 카드 받음
   */
  const hit = () => {
    gameStore.hit();
  };

  /**
   * 플레이어가 스탠드를 선택합니다.
   * 요구사항 1.5: 플레이어가 "스탠드"를 선택하면 CPU 차례로 진행
   */
  const stand = () => {
    gameStore.stand();
  };

  /**
   * 새 라운드를 시작합니다.
   */
  const newRound = () => {
    gameStore.newRound();
  };

  /**
   * 게임을 완전히 리셋합니다.
   */
  const resetGame = () => {
    gameStore.resetGame();
  };

  // 게임 초기화 함수
  /**
   * 게임을 초기화합니다.
   * 컴포넌트가 마운트될 때 호출하여 게임을 준비 상태로 만듭니다.
   */
  const initializeGame = () => {
    // 게임이 이미 진행 중이 아니라면 대기 상태로 설정
    if (!gameStore.isGameInProgress) {
      // 게임 스토어는 이미 초기화된 상태이므로 별도 작업 불필요
      // 필요시 추가 초기화 로직을 여기에 구현
    }
  };

  // 게임 상태 확인 헬퍼 함수들
  
  /**
   * 현재 게임이 진행 중인지 확인합니다.
   */
  const isGameInProgress = computed(() => {
    return gameState.value === 'player-turn' || gameState.value === 'dealer-turn';
  });

  /**
   * 게임이 시작 가능한 상태인지 확인합니다.
   */
  const canStartGame = computed(() => {
    return gameState.value === 'waiting' || gameState.value === 'game-over';
  });

  /**
   * 새 라운드를 시작할 수 있는지 확인합니다.
   */
  const canStartNewRound = computed(() => {
    return gameState.value === 'game-over' && deckCount.value >= 4; // 최소 4장은 있어야 함
  });

  /**
   * 덱을 새로 섞어야 하는지 확인합니다.
   */
  const shouldShuffleDeck = computed(() => {
    return deckCount.value < 10; // 카드가 10장 미만이면 새 덱 권장
  });

  // 게임 통계 정보
  const gameInfo = computed(() => gameStore.getGameInfo);
  const gameResultInfo = computed(() => gameStore.getGameResultInfo);

  return {
    // 게임 상태
    gameState,
    gameResult,
    isGameOver,
    isPlayerTurn,
    isWaiting,
    isGameInProgress,
    
    // 플레이어 정보
    playerHand,
    playerValue,
    playerCardCount,
    playerHasBlackjack,
    playerIsBust,
    
    // 딜러 정보
    dealerHand,
    dealerValue,
    dealerCardCount,
    dealerHasBlackjack,
    dealerIsBust,
    dealerCards,
    dealerDisplayValue,
    
    // 덱 정보
    deckCount,
    
    // 액션 가능 여부
    canHit,
    canStand,
    canStartGame,
    canStartNewRound,
    shouldShuffleDeck,
    
    // 게임 결과
    resultMessage,
    gameInfo,
    gameResultInfo,
    
    // 게임 액션
    startNewGame,
    hit,
    stand,
    newRound,
    resetGame,
    initializeGame
  };
}
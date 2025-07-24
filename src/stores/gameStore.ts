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

  // 계산된 속성들
  const deck = computed(() => gameEngine.getDeck());
  const playerHand = computed(() => gameEngine.getPlayerHand());
  const dealerHand = computed(() => gameEngine.getDealerHand());
  const deckCount = computed(() => deck.value.getRemainingCount());

  // 게임 상태 확인 계산된 속성들
  const isPlayerTurn = computed(() => gameState.value === 'player-turn');
  const isGameOver = computed(() => gameState.value === 'game-over');
  const isWaiting = computed(() => gameState.value === 'waiting');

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
   */
  const hit = () => {
    gameEngine.playerHit();
    updateStateFromEngine();
  };

  /**
   * 플레이어가 스탠드를 선택합니다.
   */
  const stand = () => {
    gameEngine.playerStand();
    updateStateFromEngine();
    dealerHiddenCard.value = false; // 딜러 카드 공개
  };

  /**
   * 새 라운드를 시작합니다.
   */
  const newRound = () => {
    gameEngine.resetRound();
    updateStateFromEngine();
    dealerHiddenCard.value = true;
  };

  /**
   * 게임 엔진의 상태를 스토어 상태에 동기화합니다.
   */
  const updateStateFromEngine = () => {
    gameState.value = gameEngine.getGameState();
    gameResult.value = gameEngine.getGameResult();
  };

  /**
   * 게임 결과 메시지를 반환합니다.
   */
  const getResultMessage = computed(() => {
    switch (gameResult.value) {
      case 'player-win':
        return '플레이어 승리!';
      case 'dealer-win':
        return '딜러 승리!';
      case 'push':
        return '무승부!';
      case 'player-blackjack':
        return '플레이어 블랙잭!';
      case 'dealer-blackjack':
        return '딜러 블랙잭!';
      default:
        return '';
    }
  });

  return {
    // 상태
    gameState,
    gameResult,
    dealerHiddenCard,
    
    // 계산된 속성
    deck,
    playerHand,
    dealerHand,
    deckCount,
    isPlayerTurn,
    isGameOver,
    isWaiting,
    getResultMessage,
    
    // 액션
    startNewGame,
    hit,
    stand,
    newRound
  };
});
import { storeToRefs } from 'pinia';
import { useGameStore } from '@/stores/gameStore';

/**
 * 블랙잭 게임 로직을 위한 컴포저블
 * 게임 스토어와 연결하여 게임 상태와 액션을 제공합니다.
 */
export const useBlackjack = () => {
  const gameStore = useGameStore();

  // 반응형 상태 참조
  const {
    gameState,
    gameResult,
    dealerHiddenCard,
    deck,
    playerHand,
    dealerHand,
    deckCount,
    isPlayerTurn,
    isGameOver,
    isWaiting,
    getResultMessage
  } = storeToRefs(gameStore);

  // 게임 액션들
  const {
    startNewGame,
    hit,
    stand,
    newRound
  } = gameStore;

  /**
   * 게임을 초기화합니다.
   */
  const initializeGame = () => {
    // 필요한 경우 초기화 로직 추가
    console.log('블랙잭 게임이 초기화되었습니다.');
  };

  /**
   * 플레이어 액션을 처리합니다.
   */
  const playerAction = (action: 'hit' | 'stand') => {
    if (!isPlayerTurn.value) {
      console.warn('플레이어 턴이 아닙니다.');
      return;
    }

    switch (action) {
      case 'hit':
        hit();
        console.log('플레이어가 히트를 선택했습니다.');
        break;
      case 'stand':
        stand();
        console.log('플레이어가 스탠드를 선택했습니다.');
        break;
      default:
        console.warn('알 수 없는 액션:', action);
    }
  };

  /**
   * 게임 상태 정보를 로그로 출력합니다 (디버깅용).
   */
  const logGameState = () => {
    console.log('=== 게임 상태 ===');
    console.log('게임 상태:', gameState.value);
    console.log('플레이어 핸드:', playerHand.value.getValue());
    console.log('딜러 핸드:', dealerHand.value.getValue());
    console.log('남은 카드:', deckCount.value);
    console.log('게임 결과:', gameResult.value);
  };

  return {
    // 상태
    gameState,
    gameResult,
    dealerHiddenCard,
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
    newRound,
    
    // 유틸리티
    initializeGame,
    playerAction,
    logGameState
  };
};
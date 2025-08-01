import { describe, it, expect, beforeEach } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useBlackjack } from '../useBlackjack';

describe('useBlackjack 컴포저블', () => {
  beforeEach(() => {
    // 각 테스트 전에 새로운 Pinia 인스턴스 생성
    setActivePinia(createPinia());
  });

  describe('초기 상태', () => {
    it('초기 상태가 올바르게 설정되어야 한다', () => {
      const blackjack = useBlackjack();
      
      expect(blackjack.gameState.value).toBe('waiting');
      expect(blackjack.gameResult.value).toBeNull();
      expect(blackjack.isWaiting.value).toBe(true);
      expect(blackjack.isGameOver.value).toBe(false);
      expect(blackjack.isPlayerTurn.value).toBe(false);
      expect(blackjack.isGameInProgress.value).toBe(false);
    });

    it('초기 플레이어 상태가 올바르게 설정되어야 한다', () => {
      const blackjack = useBlackjack();
      
      expect(blackjack.playerCardCount.value).toBe(0);
      expect(blackjack.playerValue.value).toBe(0);
      expect(blackjack.playerHasBlackjack.value).toBe(false);
      expect(blackjack.playerIsBust.value).toBe(false);
    });

    it('초기 딜러 상태가 올바르게 설정되어야 한다', () => {
      const blackjack = useBlackjack();
      
      expect(blackjack.dealerCardCount.value).toBe(0);
      expect(blackjack.dealerValue.value).toBe(0);
      expect(blackjack.dealerHasBlackjack.value).toBe(false);
      expect(blackjack.dealerIsBust.value).toBe(false);
    });

    it('초기 덱 상태가 올바르게 설정되어야 한다', () => {
      const blackjack = useBlackjack();
      
      expect(blackjack.deckCount.value).toBe(52);
    });
  });

  describe('게임 시작', () => {
    it('새 게임을 시작할 수 있어야 한다', () => {
      const blackjack = useBlackjack();
      
      expect(blackjack.canStartGame.value).toBe(true);
      
      blackjack.startNewGame();
      
      // 블랙잭이 나올 수 있으므로 게임 상태는 player-turn 또는 game-over일 수 있음
      expect(['player-turn', 'game-over']).toContain(blackjack.gameState.value);
      expect(blackjack.playerCardCount.value).toBe(2);
      expect(blackjack.dealerCardCount.value).toBe(2);
      expect(blackjack.deckCount.value).toBe(48);
    });

    it('게임 초기화가 올바르게 작동해야 한다', () => {
      const blackjack = useBlackjack();
      
      expect(() => blackjack.initializeGame()).not.toThrow();
    });
  });

  describe('플레이어 액션', () => {
    it('히트 액션이 올바르게 작동해야 한다', () => {
      const blackjack = useBlackjack();
      
      blackjack.startNewGame();
      
      if (blackjack.gameState.value === 'player-turn') {
        expect(blackjack.canHit.value).toBe(true);
        
        expect(() => blackjack.hit()).not.toThrow();
        
        // 히트 후 게임 상태는 player-turn 또는 game-over일 수 있음
        expect(['player-turn', 'game-over']).toContain(blackjack.gameState.value);
      } else {
        // 블랙잭인 경우
        expect(blackjack.canHit.value).toBe(false);
      }
    });

    it('스탠드 액션이 올바르게 작동해야 한다', () => {
      const blackjack = useBlackjack();
      
      blackjack.startNewGame();
      
      if (blackjack.gameState.value === 'player-turn') {
        expect(blackjack.canStand.value).toBe(true);
        
        blackjack.stand();
        
        expect(blackjack.gameState.value).toBe('game-over');
        expect(blackjack.gameResult.value).not.toBeNull();
      } else {
        // 블랙잭인 경우
        expect(blackjack.canStand.value).toBe(false);
        expect(blackjack.gameState.value).toBe('game-over');
      }
    });
  });

  describe('게임 상태 확인', () => {
    it('게임 진행 상태를 올바르게 확인해야 한다', () => {
      const blackjack = useBlackjack();
      
      // 초기 상태
      expect(blackjack.isGameInProgress.value).toBe(false);
      expect(blackjack.canStartGame.value).toBe(true);
      
      blackjack.startNewGame();
      
      if (blackjack.gameState.value === 'player-turn') {
        expect(blackjack.isGameInProgress.value).toBe(true);
        expect(blackjack.canStartGame.value).toBe(false);
      } else {
        // 블랙잭으로 게임이 바로 종료된 경우
        expect(blackjack.isGameInProgress.value).toBe(false);
        expect(blackjack.canStartGame.value).toBe(true);
      }
    });

    it('새 라운드 시작 가능 여부를 올바르게 확인해야 한다', () => {
      const blackjack = useBlackjack();
      
      // 초기에는 새 라운드를 시작할 수 없음
      expect(blackjack.canStartNewRound.value).toBe(false);
      
      blackjack.startNewGame();
      
      // 게임을 종료 상태로 만들기
      if (blackjack.gameState.value === 'player-turn') {
        blackjack.stand();
      }
      
      // 게임이 종료되고 충분한 카드가 있으면 새 라운드 시작 가능
      expect(blackjack.canStartNewRound.value).toBe(true);
    });

    it('덱 셔플 필요 여부를 올바르게 확인해야 한다', () => {
      const blackjack = useBlackjack();
      
      // 초기에는 덱이 충분함
      expect(blackjack.shouldShuffleDeck.value).toBe(false);
      
      // 덱 카드 수가 52장이므로 셔플이 필요하지 않음
      expect(blackjack.deckCount.value).toBe(52);
    });
  });

  describe('새 라운드', () => {
    it('새 라운드를 시작할 수 있어야 한다', () => {
      const blackjack = useBlackjack();
      
      // 첫 번째 게임
      blackjack.startNewGame();
      
      // 게임을 종료 상태로 만들기
      if (blackjack.gameState.value === 'player-turn') {
        blackjack.stand();
      }
      
      expect(blackjack.canStartNewRound.value).toBe(true);
      
      // 새 라운드 시작
      blackjack.newRound();
      
      // 새 라운드에서는 카드가 다시 딜링됨
      expect(['player-turn', 'game-over']).toContain(blackjack.gameState.value);
      expect(blackjack.playerCardCount.value).toBe(2);
      expect(blackjack.dealerCardCount.value).toBe(2);
    });
  });

  describe('게임 정보', () => {
    it('게임 정보를 올바르게 제공해야 한다', () => {
      const blackjack = useBlackjack();
      
      blackjack.startNewGame();
      
      const gameInfo = blackjack.gameInfo.value;
      
      expect(gameInfo).toHaveProperty('playerValue');
      expect(gameInfo).toHaveProperty('dealerValue');
      expect(gameInfo).toHaveProperty('playerCardCount');
      expect(gameInfo).toHaveProperty('dealerCardCount');
      expect(gameInfo).toHaveProperty('remainingCards');
      expect(gameInfo).toHaveProperty('canHit');
      expect(gameInfo).toHaveProperty('canStand');
      
      expect(typeof gameInfo.playerValue).toBe('number');
      expect(typeof gameInfo.dealerValue).toBe('number');
      expect(gameInfo.playerCardCount).toBe(2);
      expect(gameInfo.dealerCardCount).toBe(2);
      expect(gameInfo.remainingCards).toBe(48);
    });

    it('게임 결과 정보를 올바르게 제공해야 한다', () => {
      const blackjack = useBlackjack();
      
      blackjack.startNewGame();
      
      const resultInfo = blackjack.gameResultInfo.value;
      
      expect(resultInfo).toHaveProperty('result');
      expect(resultInfo).toHaveProperty('message');
      expect(resultInfo).toHaveProperty('playerFinalValue');
      expect(resultInfo).toHaveProperty('dealerFinalValue');
      
      expect(typeof resultInfo.message).toBe('string');
      expect(typeof resultInfo.playerFinalValue).toBe('number');
      expect(typeof resultInfo.dealerFinalValue).toBe('number');
    });

    it('결과 메시지를 올바르게 제공해야 한다', () => {
      const blackjack = useBlackjack();
      
      // 초기에는 결과 메시지가 없음
      expect(blackjack.resultMessage.value).toBe('');
      
      blackjack.startNewGame();
      
      // 게임이 진행 중이거나 종료된 상태에 따라 메시지가 달라짐
      expect(typeof blackjack.resultMessage.value).toBe('string');
    });
  });

  describe('딜러 카드 표시', () => {
    it('딜러 카드 표시 로직이 올바르게 작동해야 한다', () => {
      const blackjack = useBlackjack();
      
      blackjack.startNewGame();
      
      // 게임 중에는 딜러의 일부 카드만 표시될 수 있음
      expect(Array.isArray(blackjack.dealerCards.value)).toBe(true);
      expect(typeof blackjack.dealerDisplayValue.value).toBe('number');
    });
  });

  describe('게임 리셋', () => {
    it('게임을 완전히 리셋할 수 있어야 한다', () => {
      const blackjack = useBlackjack();
      
      blackjack.startNewGame();
      
      // 게임을 진행한 후
      if (blackjack.gameState.value === 'player-turn') {
        blackjack.stand();
      }
      
      // 게임 리셋
      blackjack.resetGame();
      
      // 리셋 후 초기 상태로 돌아가야 함
      expect(blackjack.gameState.value).toBe('waiting');
      expect(blackjack.deckCount.value).toBe(52); // 새 덱
    });
  });
});
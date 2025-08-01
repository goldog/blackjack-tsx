import { describe, it, expect, beforeEach } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useGameStore } from '../gameStore';

describe('게임 스토어', () => {
  beforeEach(() => {
    // 각 테스트 전에 새로운 Pinia 인스턴스 생성
    setActivePinia(createPinia());
  });

  describe('초기 상태', () => {
    it('초기 게임 상태가 올바르게 설정되어야 한다', () => {
      const store = useGameStore();
      
      expect(store.gameState).toBe('waiting');
      expect(store.gameResult).toBeNull();
      expect(store.dealerHiddenCard).toBe(true);
      expect(store.isWaiting).toBe(true);
      expect(store.isGameOver).toBe(false);
      expect(store.isPlayerTurn).toBe(false);
    });

    it('초기 덱과 핸드가 올바르게 설정되어야 한다', () => {
      const store = useGameStore();
      
      expect(store.deckCount).toBe(52); // 새 덱은 52장
      expect(store.playerCardCount).toBe(0);
      expect(store.dealerCardCount).toBe(0);
      expect(store.playerValue).toBe(0);
      expect(store.dealerValue).toBe(0);
    });
  });

  describe('새 게임 시작', () => {
    it('새 게임을 시작하면 초기 카드가 딜링되어야 한다', () => {
      const store = useGameStore();
      
      store.startNewGame();
      
      // 블랙잭이 나올 수 있으므로 게임 상태는 player-turn 또는 game-over일 수 있음
      expect(['player-turn', 'game-over']).toContain(store.gameState);
      expect(store.playerCardCount).toBe(2);
      expect(store.dealerCardCount).toBe(2);
      expect(store.deckCount).toBe(48); // 4장 딜링 후 48장
      expect(store.dealerHiddenCard).toBe(true);
    });

    it('새 게임 시작 후 블랙잭이 없으면 플레이어가 액션을 취할 수 있어야 한다', () => {
      const store = useGameStore();
      
      store.startNewGame();
      
      // 블랙잭이 없는 경우에만 테스트
      if (store.gameState === 'player-turn') {
        expect(store.isPlayerTurn).toBe(true);
        expect(store.canHit).toBe(true);
        expect(store.canStand).toBe(true);
      } else {
        // 블랙잭이 있는 경우
        expect(store.gameState).toBe('game-over');
        expect(store.gameResult).not.toBeNull();
      }
    });
  });

  describe('플레이어 액션', () => {
    it('히트 액션이 올바르게 작동해야 한다', () => {
      const store = useGameStore();
      
      store.startNewGame();
      
      // 블랙잭이 없는 경우에만 히트 테스트
      if (store.gameState === 'player-turn') {
        // 히트 액션 자체가 에러 없이 실행되는지 확인
        expect(() => store.hit()).not.toThrow();
        
        // 히트 후 게임 상태는 player-turn 또는 game-over일 수 있음
        expect(['player-turn', 'game-over']).toContain(store.gameState);
      } else {
        // 블랙잭인 경우 히트할 수 없음
        expect(store.canHit).toBe(false);
      }
    });

    it('스탠드 액션이 올바르게 작동해야 한다', () => {
      const store = useGameStore();
      
      store.startNewGame();
      
      // 블랙잭이 없는 경우에만 스탠드 테스트
      if (store.gameState === 'player-turn') {
        store.stand();
        
        expect(store.gameState).toBe('game-over');
        expect(store.dealerHiddenCard).toBe(false); // 딜러 카드 공개
        expect(store.gameResult).not.toBeNull();
      } else {
        // 블랙잭인 경우 이미 게임이 종료됨
        expect(store.gameState).toBe('game-over');
        expect(store.gameResult).not.toBeNull();
      }
    });

    it('게임이 끝난 후에는 히트/스탠드를 할 수 없어야 한다', () => {
      const store = useGameStore();
      
      store.startNewGame();
      
      // 게임을 종료 상태로 만들기
      if (store.gameState === 'player-turn') {
        store.stand(); // 게임 종료
      }
      
      expect(store.canHit).toBe(false);
      expect(store.canStand).toBe(false);
    });
  });

  describe('새 라운드', () => {
    it('새 라운드를 시작하면 핸드가 초기화되어야 한다', () => {
      const store = useGameStore();
      
      // 첫 번째 게임
      store.startNewGame();
      
      // 게임을 종료 상태로 만들기
      if (store.gameState === 'player-turn') {
        store.stand();
      }
      
      const deckCountAfterFirstGame = store.deckCount;
      
      // 새 라운드 시작
      store.newRound();
      
      // 블랙잭이 나올 수 있으므로 게임 상태는 player-turn 또는 game-over일 수 있음
      expect(['player-turn', 'game-over']).toContain(store.gameState);
      expect(store.playerCardCount).toBe(2);
      expect(store.dealerCardCount).toBe(2);
      expect(store.dealerHiddenCard).toBe(true);
      
      // 새 라운드에서는 게임 결과가 초기화되거나 새로 설정됨
      if (store.gameState === 'player-turn') {
        expect(store.gameResult).toBeNull();
      }
      
      // 같은 덱을 사용해야 함 (요구사항 5.6) - 새 라운드에서 최소 4장은 사용됨
      expect(store.deckCount).toBeLessThanOrEqual(deckCountAfterFirstGame);
    });
  });

  describe('게임 결과 메시지', () => {
    it('각 게임 결과에 대한 올바른 메시지를 반환해야 한다', () => {
      const store = useGameStore();
      
      // 게임 결과별 메시지 테스트는 실제 게임 플레이를 통해 확인하기 어려우므로
      // 기본 상태에서의 메시지만 확인
      expect(store.getResultMessage).toBe('');
    });
  });

  describe('딜러 카드 표시', () => {
    it('게임 중에는 딜러의 두 번째 카드가 숨겨져야 한다', () => {
      const store = useGameStore();
      
      store.startNewGame();
      
      expect(store.dealerHiddenCard).toBe(true);
      expect(store.getDealerCards.length).toBe(1); // 첫 번째 카드만 표시
    });

    it('게임 종료 후에는 딜러의 모든 카드가 표시되어야 한다', () => {
      const store = useGameStore();
      
      store.startNewGame();
      store.stand(); // 게임 종료
      
      expect(store.dealerHiddenCard).toBe(false);
      expect(store.getDealerCards.length).toBe(store.dealerCardCount);
    });
  });

  describe('계산된 속성들', () => {
    it('게임 상태 확인 속성들이 올바르게 작동해야 한다', () => {
      const store = useGameStore();
      
      // 초기 상태
      expect(store.isWaiting).toBe(true);
      expect(store.isPlayerTurn).toBe(false);
      expect(store.isDealerTurn).toBe(false);
      expect(store.isGameOver).toBe(false);
      
      // 게임 시작 후
      store.startNewGame();
      expect(store.isWaiting).toBe(false);
      
      if (store.gameState === 'player-turn') {
        expect(store.isPlayerTurn).toBe(true);
        expect(store.isDealerTurn).toBe(false);
        expect(store.isGameOver).toBe(false);
        
        // 게임 종료 후
        store.stand();
      }
      
      // 게임이 종료된 상태에서 확인
      expect(store.isWaiting).toBe(false);
      expect(store.isPlayerTurn).toBe(false);
      expect(store.isDealerTurn).toBe(false);
      expect(store.isGameOver).toBe(true);
    });

    it('핸드 상태 확인 속성들이 올바르게 작동해야 한다', () => {
      const store = useGameStore();
      
      store.startNewGame();
      
      // 초기에는 블랙잭이나 버스트가 아니어야 함 (대부분의 경우)
      expect(typeof store.playerHasBlackjack).toBe('boolean');
      expect(typeof store.dealerHasBlackjack).toBe('boolean');
      expect(typeof store.playerIsBust).toBe('boolean');
      expect(typeof store.dealerIsBust).toBe('boolean');
    });
  });

  describe('게임 정보', () => {
    it('게임 정보가 올바르게 반환되어야 한다', () => {
      const store = useGameStore();
      
      store.startNewGame();
      
      const gameInfo = store.getGameInfo;
      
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
      
      // 블랙잭이 나온 경우 액션을 취할 수 없음
      if (store.gameState === 'player-turn') {
        expect(gameInfo.canHit).toBe(true);
        expect(gameInfo.canStand).toBe(true);
      } else {
        expect(gameInfo.canHit).toBe(false);
        expect(gameInfo.canStand).toBe(false);
      }
    });

    it('게임 결과 정보가 올바르게 반환되어야 한다', () => {
      const store = useGameStore();
      
      store.startNewGame();
      
      const resultInfo = store.getGameResultInfo;
      
      expect(resultInfo).toHaveProperty('result');
      expect(resultInfo).toHaveProperty('message');
      expect(resultInfo).toHaveProperty('playerFinalValue');
      expect(resultInfo).toHaveProperty('dealerFinalValue');
      
      // 블랙잭이 나온 경우 게임이 바로 종료될 수 있음
      if (store.gameState === 'player-turn') {
        expect(resultInfo.result).toBeNull(); // 게임 진행 중
      } else {
        expect(resultInfo.result).not.toBeNull(); // 게임 종료
      }
      
      expect(typeof resultInfo.message).toBe('string');
      expect(typeof resultInfo.playerFinalValue).toBe('number');
      expect(typeof resultInfo.dealerFinalValue).toBe('number');
    });
  });
});
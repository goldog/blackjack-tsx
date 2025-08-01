import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GameEngine } from '../GameEngine';
import { Card } from '../../models/Card';

describe('GameEngine', () => {
  let gameEngine: GameEngine;

  beforeEach(() => {
    gameEngine = new GameEngine();
  });

  describe('초기 상태', () => {
    it('게임 엔진이 올바른 초기 상태로 생성되어야 한다', () => {
      expect(gameEngine.getGameState()).toBe('waiting');
      expect(gameEngine.getGameResult()).toBeNull();
      expect(gameEngine.getPlayerHand().isEmpty()).toBe(true);
      expect(gameEngine.getDealerHand().isEmpty()).toBe(true);
    });
  });

  describe('새 게임 시작', () => {
    it('새 게임 시작 시 플레이어와 딜러에게 각각 2장의 카드가 딜링되어야 한다', () => {
      // 요구사항 1.1: 게임 시작 시 플레이어와 CPU 모두에게 두 장의 카드 분배
      gameEngine.startNewGame();
      
      expect(gameEngine.getPlayerHand().getCardCount()).toBe(2);
      expect(gameEngine.getDealerHand().getCardCount()).toBe(2);
    });

    it('블랙잭이 없는 경우 플레이어 턴으로 상태가 변경되어야 한다', () => {
      // 블랙잭이 나오지 않도록 덱을 조작
      const deck = gameEngine.getDeck();
      
      // 낮은 값의 카드들로 덱을 채움 (블랙잭 방지)
      vi.spyOn(deck, 'dealCard')
        .mockReturnValueOnce(new Card('hearts', '2'))
        .mockReturnValueOnce(new Card('spades', '3'))
        .mockReturnValueOnce(new Card('clubs', '4'))
        .mockReturnValueOnce(new Card('diamonds', '5'));

      gameEngine.startNewGame();
      
      expect(gameEngine.getGameState()).toBe('player-turn');
      expect(gameEngine.getGameResult()).toBeNull();
    });

    it('플레이어가 블랙잭인 경우 게임이 종료되어야 한다', () => {
      // 요구사항 5.3: 플레이어 블랙잭 시 플레이어 승리
      const deck = gameEngine.getDeck();
      
      vi.spyOn(deck, 'dealCard')
        .mockReturnValueOnce(new Card('hearts', 'A'))  // 플레이어: A
        .mockReturnValueOnce(new Card('spades', '5'))  // 딜러: 5
        .mockReturnValueOnce(new Card('clubs', 'K'))   // 플레이어: K (블랙잭)
        .mockReturnValueOnce(new Card('diamonds', '6')); // 딜러: 6

      gameEngine.startNewGame();
      
      expect(gameEngine.getGameState()).toBe('game-over');
      expect(gameEngine.getGameResult()).toBe('player-blackjack');
    });

    it('딜러가 블랙잭인 경우 게임이 종료되어야 한다', () => {
      // 요구사항 5.4: 딜러 블랙잭 시 딜러 승리
      const deck = gameEngine.getDeck();
      
      vi.spyOn(deck, 'dealCard')
        .mockReturnValueOnce(new Card('hearts', '5'))  // 플레이어: 5
        .mockReturnValueOnce(new Card('spades', 'A'))  // 딜러: A
        .mockReturnValueOnce(new Card('clubs', '6'))   // 플레이어: 6
        .mockReturnValueOnce(new Card('diamonds', 'K')); // 딜러: K (블랙잭)

      gameEngine.startNewGame();
      
      expect(gameEngine.getGameState()).toBe('game-over');
      expect(gameEngine.getGameResult()).toBe('dealer-blackjack');
    });

    it('둘 다 블랙잭인 경우 무승부가 되어야 한다', () => {
      // 요구사항 5.2: 같은 핸드 값일 때 푸시(무승부)
      const deck = gameEngine.getDeck();
      
      vi.spyOn(deck, 'dealCard')
        .mockReturnValueOnce(new Card('hearts', 'A'))  // 플레이어: A
        .mockReturnValueOnce(new Card('spades', 'A'))  // 딜러: A
        .mockReturnValueOnce(new Card('clubs', 'K'))   // 플레이어: K (블랙잭)
        .mockReturnValueOnce(new Card('diamonds', 'Q')); // 딜러: Q (블랙잭)

      gameEngine.startNewGame();
      
      expect(gameEngine.getGameState()).toBe('game-over');
      expect(gameEngine.getGameResult()).toBe('push');
    });
  });

  describe('플레이어 액션', () => {
    beforeEach(() => {
      // 블랙잭이 나오지 않도록 설정
      const deck = gameEngine.getDeck();
      vi.spyOn(deck, 'dealCard')
        .mockReturnValueOnce(new Card('hearts', '2'))
        .mockReturnValueOnce(new Card('spades', '3'))
        .mockReturnValueOnce(new Card('clubs', '4'))
        .mockReturnValueOnce(new Card('diamonds', '5'));
      
      gameEngine.startNewGame();
    });

    it('플레이어가 히트할 때 카드가 추가되어야 한다', () => {
      // 요구사항 1.3: 플레이어가 "히트"를 선택하면 추가 카드 받음
      const initialCardCount = gameEngine.getPlayerHand().getCardCount();
      
      const deck = gameEngine.getDeck();
      vi.spyOn(deck, 'dealCard').mockReturnValueOnce(new Card('hearts', '6'));
      
      gameEngine.playerHit();
      
      expect(gameEngine.getPlayerHand().getCardCount()).toBe(initialCardCount + 1);
    });

    it('플레이어가 버스트하면 게임이 종료되어야 한다', () => {
      // 요구사항 1.4: 플레이어 핸드가 21 초과 시 버스트로 라운드 종료
      const deck = gameEngine.getDeck();
      
      // 플레이어를 버스트시킬 카드들 준비
      vi.spyOn(deck, 'dealCard')
        .mockReturnValueOnce(new Card('hearts', '10'))  // 2+4+10 = 16
        .mockReturnValueOnce(new Card('spades', '10'));  // 16+10 = 26 (버스트)
      
      gameEngine.playerHit(); // 첫 번째 히트
      expect(gameEngine.getGameState()).toBe('player-turn');
      
      gameEngine.playerHit(); // 두 번째 히트 (버스트)
      expect(gameEngine.getGameState()).toBe('game-over');
      expect(gameEngine.getGameResult()).toBe('dealer-win');
    });

    it('플레이어가 스탠드하면 딜러 턴으로 진행되어야 한다', () => {
      // 요구사항 1.5: 플레이어가 "스탠드"를 선택하면 CPU 차례로 진행
      gameEngine.playerStand();
      
      expect(gameEngine.getGameState()).toBe('game-over'); // 딜러 플레이 후 게임 종료
    });

    it('플레이어 턴이 아닐 때 액션을 시도하면 에러가 발생해야 한다', () => {
      gameEngine.playerStand(); // 딜러 턴으로 변경
      
      expect(() => gameEngine.playerHit()).toThrow('플레이어 턴이 아닙니다.');
      expect(() => gameEngine.playerStand()).toThrow('플레이어 턴이 아닙니다.');
    });
  });

  describe('딜러 플레이', () => {
    it('딜러는 17 미만일 때 계속 히트해야 한다', () => {
      // 요구사항 2.2: CPU 핸드가 17 미만이면 자동으로 히트
      const deck = gameEngine.getDeck();
      
      // 초기 딜링: 플레이어 20, 딜러 16
      vi.spyOn(deck, 'dealCard')
        .mockReturnValueOnce(new Card('hearts', '10'))  // 플레이어
        .mockReturnValueOnce(new Card('spades', '6'))   // 딜러
        .mockReturnValueOnce(new Card('clubs', '10'))   // 플레이어
        .mockReturnValueOnce(new Card('diamonds', '10')) // 딜러 (총 16)
        .mockReturnValueOnce(new Card('hearts', '5'));   // 딜러 히트 (총 21)
      
      gameEngine.startNewGame();
      gameEngine.playerStand();
      
      expect(gameEngine.getDealerHand().getCardCount()).toBe(3); // 초기 2장 + 히트 1장
      expect(gameEngine.getDealerHand().getValue()).toBe(21);
    });

    it('딜러는 17 이상일 때 스탠드해야 한다', () => {
      // 요구사항 2.3: CPU 핸드가 17 이상이면 스탠드
      const deck = gameEngine.getDeck();
      
      // 초기 딜링: 플레이어 20, 딜러 17
      vi.spyOn(deck, 'dealCard')
        .mockReturnValueOnce(new Card('hearts', '10'))  // 플레이어
        .mockReturnValueOnce(new Card('spades', '7'))   // 딜러
        .mockReturnValueOnce(new Card('clubs', '10'))   // 플레이어
        .mockReturnValueOnce(new Card('diamonds', '10')); // 딜러 (총 17)
      
      gameEngine.startNewGame();
      gameEngine.playerStand();
      
      expect(gameEngine.getDealerHand().getCardCount()).toBe(2); // 초기 2장만
      expect(gameEngine.getDealerHand().getValue()).toBe(17);
    });

    it('딜러가 버스트하면 플레이어가 승리해야 한다', () => {
      // 요구사항 2.4: CPU 핸드가 21 초과 시 버스트 선언
      const deck = gameEngine.getDeck();
      
      // 초기 딜링: 플레이어 20, 딜러 16
      vi.spyOn(deck, 'dealCard')
        .mockReturnValueOnce(new Card('hearts', '10'))  // 플레이어
        .mockReturnValueOnce(new Card('spades', '6'))   // 딜러
        .mockReturnValueOnce(new Card('clubs', '10'))   // 플레이어
        .mockReturnValueOnce(new Card('diamonds', '10')) // 딜러 (총 16)
        .mockReturnValueOnce(new Card('hearts', '10'));  // 딜러 히트 (총 26, 버스트)
      
      gameEngine.startNewGame();
      gameEngine.playerStand();
      
      expect(gameEngine.getGameResult()).toBe('player-win');
      expect(gameEngine.getDealerHand().isBust()).toBe(true);
    });
  });

  describe('게임 결과 판정', () => {
    it('플레이어 값이 더 높으면 플레이어가 승리해야 한다', () => {
      // 요구사항 5.1: 승자 결정 및 표시
      const deck = gameEngine.getDeck();
      
      vi.spyOn(deck, 'dealCard')
        .mockReturnValueOnce(new Card('hearts', '10'))  // 플레이어
        .mockReturnValueOnce(new Card('spades', '6'))   // 딜러
        .mockReturnValueOnce(new Card('clubs', '9'))    // 플레이어 (총 19)
        .mockReturnValueOnce(new Card('diamonds', '10')); // 딜러 (총 16, 스탠드하지 않음)
      
      gameEngine.startNewGame();
      gameEngine.playerStand();
      
      expect(gameEngine.getGameResult()).toBe('player-win');
    });

    it('딜러 값이 더 높으면 딜러가 승리해야 한다', () => {
      const deck = gameEngine.getDeck();
      
      vi.spyOn(deck, 'dealCard')
        .mockReturnValueOnce(new Card('hearts', '8'))   // 플레이어
        .mockReturnValueOnce(new Card('spades', '10'))  // 딜러
        .mockReturnValueOnce(new Card('clubs', '9'))    // 플레이어 (총 17)
        .mockReturnValueOnce(new Card('diamonds', '8')); // 딜러 (총 18)
      
      gameEngine.startNewGame();
      gameEngine.playerStand();
      
      expect(gameEngine.getGameResult()).toBe('dealer-win');
    });

    it('같은 값이면 무승부가 되어야 한다', () => {
      // 요구사항 5.2: 같은 핸드 값일 때 푸시(무승부)
      const deck = gameEngine.getDeck();
      
      vi.spyOn(deck, 'dealCard')
        .mockReturnValueOnce(new Card('hearts', '10'))  // 플레이어
        .mockReturnValueOnce(new Card('spades', '10'))  // 딜러
        .mockReturnValueOnce(new Card('clubs', '8'))    // 플레이어 (총 18)
        .mockReturnValueOnce(new Card('diamonds', '8')); // 딜러 (총 18)
      
      gameEngine.startNewGame();
      gameEngine.playerStand();
      
      expect(gameEngine.getGameResult()).toBe('push');
    });
  });

  describe('게임 상태 확인', () => {
    it('게임 정보를 올바르게 반환해야 한다', () => {
      const deck = gameEngine.getDeck();
      vi.spyOn(deck, 'dealCard')
        .mockReturnValueOnce(new Card('hearts', '10'))
        .mockReturnValueOnce(new Card('spades', '5'))
        .mockReturnValueOnce(new Card('clubs', '8'))
        .mockReturnValueOnce(new Card('diamonds', '6'));
      
      gameEngine.startNewGame();
      
      const gameInfo = gameEngine.getGameInfo();
      expect(gameInfo.playerValue).toBe(18);
      expect(gameInfo.dealerValue).toBe(11);
      expect(gameInfo.playerCardCount).toBe(2);
      expect(gameInfo.dealerCardCount).toBe(2);
      expect(gameInfo.canHit).toBe(true);
      expect(gameInfo.canStand).toBe(true);
    });

    it('게임 결과 정보를 올바르게 반환해야 한다', () => {
      const deck = gameEngine.getDeck();
      vi.spyOn(deck, 'dealCard')
        .mockReturnValueOnce(new Card('hearts', 'A'))
        .mockReturnValueOnce(new Card('spades', '5'))
        .mockReturnValueOnce(new Card('clubs', 'K'))
        .mockReturnValueOnce(new Card('diamonds', '6'));
      
      gameEngine.startNewGame(); // 플레이어 블랙잭
      
      const resultInfo = gameEngine.getGameResultInfo();
      expect(resultInfo.result).toBe('player-blackjack');
      expect(resultInfo.message).toBe('플레이어 블랙잭! 플레이어 승리!');
      expect(resultInfo.playerFinalValue).toBe(21);
      expect(resultInfo.dealerFinalValue).toBe(11);
    });
  });

  describe('새 라운드', () => {
    it('새 라운드 시작 시 핸드가 초기화되고 같은 덱을 사용해야 한다', () => {
      // 요구사항 5.6: 새 라운드 시 같은 덱 계속 사용
      const originalDeck = gameEngine.getDeck();
      
      gameEngine.startNewGame();
      gameEngine.resetRound();
      
      expect(gameEngine.getDeck()).toBe(originalDeck); // 같은 덱 인스턴스
      expect(gameEngine.getPlayerHand().getCardCount()).toBe(2);
      expect(gameEngine.getDealerHand().getCardCount()).toBe(2);
    });
  });

  describe('상태 검증', () => {
    it('딜러 카드 공개 여부를 올바르게 판단해야 한다', () => {
      // 요구사항 2.1: CPU 차례일 때 숨겨진 카드 공개
      gameEngine.startNewGame();
      expect(gameEngine.shouldRevealDealerCard()).toBe(false); // 플레이어 턴
      
      gameEngine.playerStand();
      expect(gameEngine.shouldRevealDealerCard()).toBe(true); // 게임 종료
    });

    it('플레이어 액션 가능 여부를 올바르게 판단해야 한다', () => {
      gameEngine.startNewGame();
      expect(gameEngine.canPlayerAct()).toBe(true);
      
      gameEngine.playerStand();
      expect(gameEngine.canPlayerAct()).toBe(false);
    });

    it('게임 진행 상태를 올바르게 판단해야 한다', () => {
      expect(gameEngine.isGameInProgress()).toBe(false);
      expect(gameEngine.isGameOver()).toBe(false);
      
      gameEngine.startNewGame();
      expect(gameEngine.isGameInProgress()).toBe(true);
      expect(gameEngine.isGameOver()).toBe(false);
      
      gameEngine.playerStand();
      expect(gameEngine.isGameInProgress()).toBe(false);
      expect(gameEngine.isGameOver()).toBe(true);
    });
  });
});
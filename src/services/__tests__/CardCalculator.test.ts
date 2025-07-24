import { describe, it, expect } from 'vitest';
import { CardCalculator } from '../CardCalculator';
import { Card } from '../../models/Card';

describe('CardCalculator 서비스', () => {
  describe('핸드 값 계산 (요구사항 4.1, 4.2, 4.3)', () => {
    it('숫자 카드는 액면가로 계산되어야 한다', () => {
      const cards = [
        new Card('hearts', '5'),
        new Card('spades', '7')
      ];
      
      expect(CardCalculator.calculateHandValue(cards)).toBe(12);
    });

    it('페이스 카드(J, Q, K)는 10으로 계산되어야 한다', () => {
      const cards = [
        new Card('hearts', 'J'),
        new Card('spades', 'Q'),
        new Card('clubs', 'K')
      ];
      
      expect(CardCalculator.calculateHandValue(cards)).toBe(30);
    });

    it('에이스는 가능할 때 11로, 그렇지 않으면 1로 계산되어야 한다', () => {
      // 에이스 + 5 = 16 (에이스를 11로 계산)
      let cards = [
        new Card('hearts', 'A'),
        new Card('spades', '5')
      ];
      expect(CardCalculator.calculateHandValue(cards)).toBe(16);
      
      // 에이스 + 5 + 7 = 13 (에이스를 1로 계산)
      cards = [
        new Card('hearts', 'A'),
        new Card('spades', '5'),
        new Card('clubs', '7')
      ];
      expect(CardCalculator.calculateHandValue(cards)).toBe(13);
    });

    it('빈 배열은 0을 반환해야 한다', () => {
      expect(CardCalculator.calculateHandValue([])).toBe(0);
    });
  });

  describe('에이스 값 조정 (요구사항 4.4)', () => {
    it('21을 초과하지 않으면 에이스를 11로 유지해야 한다', () => {
      const result = CardCalculator.adjustAceValues(16, 1); // A + 5
      expect(result).toBe(16);
    });

    it('21을 초과하면 에이스를 1로 조정해야 한다', () => {
      const result = CardCalculator.adjustAceValues(23, 1); // A + 5 + 7 (초기 계산)
      expect(result).toBe(13); // 에이스를 1로 조정
    });

    it('여러 에이스를 순차적으로 조정해야 한다', () => {
      const result = CardCalculator.adjustAceValues(32, 2); // A + A + 10 (초기 계산)
      expect(result).toBe(12); // 하나의 에이스만 11로, 나머지는 1로
    });
  });

  describe('블랙잭 감지 (요구사항 4.5)', () => {
    it('첫 두 카드로 21을 만들면 블랙잭이어야 한다', () => {
      const cards = [
        new Card('hearts', 'A'),
        new Card('spades', 'K')
      ];
      
      expect(CardCalculator.isBlackjack(cards)).toBe(true);
    });

    it('세 장 이상의 카드로 21을 만들면 블랙잭이 아니어야 한다', () => {
      const cards = [
        new Card('hearts', '7'),
        new Card('spades', '7'),
        new Card('clubs', '7')
      ];
      
      expect(CardCalculator.calculateHandValue(cards)).toBe(21);
      expect(CardCalculator.isBlackjack(cards)).toBe(false);
    });

    it('내추럴 블랙잭을 감지할 수 있어야 한다', () => {
      const cards1 = [
        new Card('hearts', 'A'),
        new Card('spades', 'K')
      ];
      expect(CardCalculator.isNaturalBlackjack(cards1)).toBe(true);

      const cards2 = [
        new Card('hearts', 'A'),
        new Card('spades', '10')
      ];
      expect(CardCalculator.isNaturalBlackjack(cards2)).toBe(true);

      const cards3 = [
        new Card('hearts', '10'),
        new Card('spades', '10'),
        new Card('clubs', 'A')
      ];
      expect(CardCalculator.isNaturalBlackjack(cards3)).toBe(false);
    });
  });

  describe('버스트 감지', () => {
    it('21을 초과하면 버스트여야 한다', () => {
      expect(CardCalculator.isBust(22)).toBe(true);
      expect(CardCalculator.isBust(25)).toBe(true);
    });

    it('21 이하면 버스트가 아니어야 한다', () => {
      expect(CardCalculator.isBust(21)).toBe(false);
      expect(CardCalculator.isBust(20)).toBe(false);
      expect(CardCalculator.isBust(15)).toBe(false);
    });

    it('카드 배열이 버스트인지 확인할 수 있어야 한다', () => {
      const bustCards = [
        new Card('hearts', 'K'),
        new Card('spades', 'Q'),
        new Card('clubs', '5')
      ];
      expect(CardCalculator.isHandBust(bustCards)).toBe(true);

      const safeCards = [
        new Card('hearts', 'K'),
        new Card('spades', 'A')
      ];
      expect(CardCalculator.isHandBust(safeCards)).toBe(false);
    });
  });

  describe('소프트 에이스 감지', () => {
    it('에이스가 11로 계산될 때 소프트 에이스가 있어야 한다', () => {
      const cards = [
        new Card('hearts', 'A'),
        new Card('spades', '6')
      ];
      
      expect(CardCalculator.hasSoftAce(cards)).toBe(true);
    });

    it('에이스가 1로 계산될 때 소프트 에이스가 없어야 한다', () => {
      const cards = [
        new Card('hearts', 'A'),
        new Card('spades', '6'),
        new Card('clubs', '8')
      ];
      
      expect(CardCalculator.hasSoftAce(cards)).toBe(false);
    });

    it('에이스가 없으면 소프트 에이스가 없어야 한다', () => {
      const cards = [
        new Card('hearts', '10'),
        new Card('spades', '7')
      ];
      
      expect(CardCalculator.hasSoftAce(cards)).toBe(false);
    });
  });

  describe('핸드 비교', () => {
    it('플레이어가 더 높은 값을 가지면 플레이어 승리', () => {
      const playerCards = [new Card('hearts', 'K'), new Card('spades', '9')]; // 19
      const dealerCards = [new Card('clubs', '10'), new Card('diamonds', '7')]; // 17
      
      expect(CardCalculator.compareHands(playerCards, dealerCards)).toBe('player');
    });

    it('딜러가 더 높은 값을 가지면 딜러 승리', () => {
      const playerCards = [new Card('hearts', '10'), new Card('spades', '7')]; // 17
      const dealerCards = [new Card('clubs', 'K'), new Card('diamonds', '9')]; // 19
      
      expect(CardCalculator.compareHands(playerCards, dealerCards)).toBe('dealer');
    });

    it('같은 값이면 무승부', () => {
      const playerCards = [new Card('hearts', '10'), new Card('spades', '8')]; // 18
      const dealerCards = [new Card('clubs', 'K'), new Card('diamonds', '8')]; // 18
      
      expect(CardCalculator.compareHands(playerCards, dealerCards)).toBe('push');
    });

    it('플레이어만 버스트면 딜러 승리', () => {
      const playerCards = [new Card('hearts', 'K'), new Card('spades', 'Q'), new Card('clubs', '5')]; // 25
      const dealerCards = [new Card('diamonds', '10'), new Card('hearts', '7')]; // 17
      
      expect(CardCalculator.compareHands(playerCards, dealerCards)).toBe('dealer');
    });

    it('딜러만 버스트면 플레이어 승리', () => {
      const playerCards = [new Card('hearts', '10'), new Card('spades', '7')]; // 17
      const dealerCards = [new Card('clubs', 'K'), new Card('diamonds', 'Q'), new Card('hearts', '5')]; // 25
      
      expect(CardCalculator.compareHands(playerCards, dealerCards)).toBe('player');
    });

    it('플레이어만 블랙잭이면 플레이어 승리', () => {
      const playerCards = [new Card('hearts', 'A'), new Card('spades', 'K')]; // 블랙잭
      const dealerCards = [new Card('clubs', '10'), new Card('diamonds', '6'), new Card('hearts', '5')]; // 21
      
      expect(CardCalculator.compareHands(playerCards, dealerCards)).toBe('player');
    });

    it('둘 다 블랙잭이면 무승부', () => {
      const playerCards = [new Card('hearts', 'A'), new Card('spades', 'K')]; // 블랙잭
      const dealerCards = [new Card('clubs', 'A'), new Card('diamonds', 'Q')]; // 블랙잭
      
      expect(CardCalculator.compareHands(playerCards, dealerCards)).toBe('push');
    });
  });

  describe('가능한 값 계산', () => {
    it('에이스가 없는 경우 하나의 값만 반환해야 한다', () => {
      const cards = [new Card('hearts', '10'), new Card('spades', '7')];
      const values = CardCalculator.getPossibleValues(cards);
      
      expect(values).toEqual([17]);
    });

    it('에이스가 하나 있는 경우 두 개의 값을 반환해야 한다', () => {
      const cards = [new Card('hearts', 'A'), new Card('spades', '6')];
      const values = CardCalculator.getPossibleValues(cards);
      
      expect(values).toEqual([17, 7]); // 내림차순 정렬
    });

    it('21을 초과하는 값은 제외해야 한다', () => {
      const cards = [new Card('hearts', 'A'), new Card('spades', 'K'), new Card('clubs', '5')];
      const values = CardCalculator.getPossibleValues(cards);
      
      expect(values).toEqual([16]); // 26은 제외, 16만 유효
    });

    it('최적 값을 반환해야 한다', () => {
      const cards1 = [new Card('hearts', 'A'), new Card('spades', '6')];
      expect(CardCalculator.getBestValue(cards1)).toBe(17);

      const cards2 = [new Card('hearts', 'A'), new Card('spades', 'K'), new Card('clubs', '5')];
      expect(CardCalculator.getBestValue(cards2)).toBe(16);
    });
  });
});
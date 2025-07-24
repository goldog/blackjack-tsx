import { describe, it, expect, beforeEach } from 'vitest';
import { Hand } from '../Hand';
import { Card } from '../Card';

describe('Hand 클래스', () => {
  let hand: Hand;

  beforeEach(() => {
    hand = new Hand();
  });

  describe('카드 추가 및 관리', () => {
    it('카드를 추가할 수 있어야 한다', () => {
      const card = new Card('hearts', '5');
      hand.addCard(card);
      
      expect(hand.getCardCount()).toBe(1);
      expect(hand.getCards()).toHaveLength(1);
      expect(hand.getCards()[0]).toBe(card);
    });

    it('여러 카드를 추가할 수 있어야 한다', () => {
      const card1 = new Card('hearts', '5');
      const card2 = new Card('spades', 'K');
      
      hand.addCard(card1);
      hand.addCard(card2);
      
      expect(hand.getCardCount()).toBe(2);
      expect(hand.getCards()).toHaveLength(2);
    });

    it('핸드를 비울 수 있어야 한다', () => {
      hand.addCard(new Card('hearts', '5'));
      hand.addCard(new Card('spades', 'K'));
      
      hand.clear();
      
      expect(hand.getCardCount()).toBe(0);
      expect(hand.isEmpty()).toBe(true);
    });
  });

  describe('핸드 값 계산 (요구사항 4.1, 4.2, 4.3)', () => {
    it('숫자 카드는 액면가로 계산되어야 한다', () => {
      hand.addCard(new Card('hearts', '5'));
      hand.addCard(new Card('spades', '7'));
      
      expect(hand.getValue()).toBe(12);
    });

    it('페이스 카드(J, Q, K)는 10으로 계산되어야 한다', () => {
      hand.addCard(new Card('hearts', 'J'));
      hand.addCard(new Card('spades', 'Q'));
      hand.addCard(new Card('clubs', 'K'));
      
      expect(hand.getValue()).toBe(30);
    });

    it('에이스는 가능할 때 11로, 그렇지 않으면 1로 계산되어야 한다', () => {
      // 에이스 + 5 = 16 (에이스를 11로 계산)
      hand.addCard(new Card('hearts', 'A'));
      hand.addCard(new Card('spades', '5'));
      expect(hand.getValue()).toBe(16);
      
      // 에이스 + 5 + 7 = 13 (에이스를 1로 계산)
      hand.addCard(new Card('clubs', '7'));
      expect(hand.getValue()).toBe(13);
    });

    it('여러 에이스가 있을 때 적절히 조정되어야 한다', () => {
      // 에이스 + 에이스 = 12 (하나는 11, 하나는 1)
      hand.addCard(new Card('hearts', 'A'));
      hand.addCard(new Card('spades', 'A'));
      expect(hand.getValue()).toBe(12);
      
      // 에이스 + 에이스 + 9 = 21 (하나는 11, 하나는 1)
      hand.addCard(new Card('clubs', '9'));
      expect(hand.getValue()).toBe(21);
      
      // 에이스 + 에이스 + 9 + 5 = 16 (둘 다 1로 계산)
      hand.addCard(new Card('diamonds', '5'));
      expect(hand.getValue()).toBe(16);
    });
  });

  describe('블랙잭 감지 (요구사항 4.5)', () => {
    it('첫 두 카드로 21을 만들면 블랙잭이어야 한다', () => {
      hand.addCard(new Card('hearts', 'A'));
      hand.addCard(new Card('spades', 'K'));
      
      expect(hand.isBlackjack()).toBe(true);
      expect(hand.getValue()).toBe(21);
    });

    it('세 장 이상의 카드로 21을 만들면 블랙잭이 아니어야 한다', () => {
      hand.addCard(new Card('hearts', '7'));
      hand.addCard(new Card('spades', '7'));
      hand.addCard(new Card('clubs', '7'));
      
      expect(hand.getValue()).toBe(21);
      expect(hand.isBlackjack()).toBe(false);
    });

    it('두 카드이지만 21이 아니면 블랙잭이 아니어야 한다', () => {
      hand.addCard(new Card('hearts', '10'));
      hand.addCard(new Card('spades', '9'));
      
      expect(hand.getValue()).toBe(19);
      expect(hand.isBlackjack()).toBe(false);
    });
  });

  describe('버스트 감지', () => {
    it('21을 초과하면 버스트여야 한다', () => {
      hand.addCard(new Card('hearts', 'K'));
      hand.addCard(new Card('spades', 'Q'));
      hand.addCard(new Card('clubs', '5'));
      
      expect(hand.getValue()).toBe(25);
      expect(hand.isBust()).toBe(true);
    });

    it('21 이하면 버스트가 아니어야 한다', () => {
      hand.addCard(new Card('hearts', 'K'));
      hand.addCard(new Card('spades', 'A'));
      
      expect(hand.getValue()).toBe(21);
      expect(hand.isBust()).toBe(false);
    });
  });

  describe('소프트 에이스 감지', () => {
    it('에이스가 11로 계산될 때 소프트 에이스가 있어야 한다', () => {
      hand.addCard(new Card('hearts', 'A'));
      hand.addCard(new Card('spades', '6'));
      
      expect(hand.hasSoftAce()).toBe(true);
      expect(hand.getValue()).toBe(17);
    });

    it('에이스가 1로 계산될 때 소프트 에이스가 없어야 한다', () => {
      hand.addCard(new Card('hearts', 'A'));
      hand.addCard(new Card('spades', '6'));
      hand.addCard(new Card('clubs', '8'));
      
      expect(hand.hasSoftAce()).toBe(false);
      expect(hand.getValue()).toBe(15);
    });

    it('에이스가 없으면 소프트 에이스가 없어야 한다', () => {
      hand.addCard(new Card('hearts', '10'));
      hand.addCard(new Card('spades', '7'));
      
      expect(hand.hasSoftAce()).toBe(false);
    });
  });

  describe('유틸리티 메서드', () => {
    it('특정 인덱스의 카드를 반환할 수 있어야 한다', () => {
      const card1 = new Card('hearts', '5');
      const card2 = new Card('spades', 'K');
      
      hand.addCard(card1);
      hand.addCard(card2);
      
      expect(hand.getCardAt(0)).toBe(card1);
      expect(hand.getCardAt(1)).toBe(card2);
      expect(hand.getCardAt(2)).toBeUndefined();
    });

    it('마지막 카드를 반환할 수 있어야 한다', () => {
      const card1 = new Card('hearts', '5');
      const card2 = new Card('spades', 'K');
      
      hand.addCard(card1);
      expect(hand.getLastCard()).toBe(card1);
      
      hand.addCard(card2);
      expect(hand.getLastCard()).toBe(card2);
    });

    it('문자열 표현을 반환할 수 있어야 한다', () => {
      hand.addCard(new Card('hearts', 'A'));
      hand.addCard(new Card('spades', 'K'));
      
      const str = hand.toString();
      expect(str).toContain('A♥');
      expect(str).toContain('K♠');
      expect(str).toContain('21');
    });
  });
});
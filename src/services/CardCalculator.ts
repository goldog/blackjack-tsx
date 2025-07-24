import type { Card as CardInterface } from '@/types/game';
import { Card } from '@/models/Card';

/**
 * 카드 계산 유틸리티 클래스
 * 핸드 값 계산, 블랙잭/버스트 감지 등의 로직을 제공합니다.
 */
export class CardCalculator {
  /**
   * 카드 배열의 총 값을 계산합니다.
   * 에이스 값을 자동으로 조정하여 최적의 값을 반환합니다.
   */
  static calculateHandValue(cards: Card[]): number {
    let total = 0;
    let aces = 0;

    // 모든 카드의 값을 합산하고 에이스 개수를 세기
    for (const card of cards) {
      total += card.value;
      if (card.rank === 'A') {
        aces++;
      }
    }

    // 에이스 값 조정 (21을 초과하면 에이스를 1로 계산)
    return this.adjustAceValues(total, aces);
  }

  /**
   * 에이스 값을 조정하여 최적의 핸드 값을 반환합니다.
   */
  static adjustAceValues(total: number, aceCount: number): number {
    while (total > 21 && aceCount > 0) {
      total -= 10; // 에이스를 11에서 1로 변경 (차이는 10)
      aceCount--;
    }
    return total;
  }

  /**
   * 블랙잭인지 확인합니다 (첫 두 카드로 21).
   */
  static isBlackjack(cards: Card[]): boolean {
    return cards.length === 2 && this.calculateHandValue(cards) === 21;
  }

  /**
   * 버스트인지 확인합니다 (21 초과).
   */
  static isBust(value: number): boolean {
    return value > 21;
  }

  /**
   * 소프트 핸드인지 확인합니다 (에이스가 11로 계산되는 경우).
   */
  static isSoftHand(cards: Card[]): boolean {
    let total = 0;
    let hasAce = false;

    for (const card of cards) {
      total += card.value;
      if (card.rank === 'A') {
        hasAce = true;
      }
    }

    // 에이스가 있고 총합이 21 이하이면서 에이스가 11로 계산되는 경우
    return hasAce && total <= 21 && cards.some(card => card.rank === 'A');
  }
}
import type { Card as CardInterface } from '@/types/game';
import { Card } from './Card';

/**
 * 핸드 클래스
 * 플레이어나 딜러의 카드들을 관리하고 값을 계산합니다.
 */
export class Hand {
  private cards: Card[] = [];

  /**
   * 핸드에 카드를 추가합니다.
   */
  addCard(card: Card): void {
    this.cards.push(card);
  }

  /**
   * 핸드의 모든 카드를 반환합니다.
   */
  getCards(): Card[] {
    return [...this.cards]; // 복사본 반환
  }

  /**
   * 핸드의 총 값을 계산합니다.
   * 에이스의 값을 자동으로 조정하여 최적의 값을 반환합니다.
   */
  getValue(): number {
    let total = 0;
    let aces = 0;

    // 모든 카드의 값을 합산하고 에이스 개수를 세기
    for (const card of this.cards) {
      total += card.value;
      if (card.rank === 'A') {
        aces++;
      }
    }

    // 에이스 값 조정 (21을 초과하면 에이스를 1로 계산)
    while (total > 21 && aces > 0) {
      total -= 10; // 에이스를 11에서 1로 변경 (차이는 10)
      aces--;
    }

    return total;
  }

  /**
   * 블랙잭인지 확인합니다 (첫 두 카드로 21).
   */
  isBlackjack(): boolean {
    return this.cards.length === 2 && this.getValue() === 21;
  }

  /**
   * 버스트인지 확인합니다 (21 초과).
   */
  isBust(): boolean {
    return this.getValue() > 21;
  }

  /**
   * 핸드를 비웁니다.
   */
  clear(): void {
    this.cards = [];
  }

  /**
   * 핸드의 카드 수를 반환합니다.
   */
  getCardCount(): number {
    return this.cards.length;
  }
}
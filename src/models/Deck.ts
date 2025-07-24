import { Card } from './Card';
import type { Suit, Rank } from '@/types/game';

/**
 * 덱 클래스
 * 52장의 카드를 관리하고 셔플, 딜링 기능을 제공합니다.
 */
export class Deck {
  private cards: Card[] = [];

  constructor() {
    this.reset();
  }

  /**
   * 새로운 52장 카드 덱을 생성하고 셔플합니다.
   */
  reset(): void {
    this.cards = [];
    const suits: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
    const ranks: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

    // 모든 카드 조합 생성
    for (const suit of suits) {
      for (const rank of ranks) {
        this.cards.push(new Card(suit, rank));
      }
    }

    this.shuffle();
  }

  /**
   * 덱을 셔플합니다 (Fisher-Yates 알고리즘 사용).
   */
  shuffle(): void {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  /**
   * 덱에서 카드 한 장을 딜링합니다.
   * @returns 딜링된 카드 또는 덱이 비어있으면 null
   */
  dealCard(): Card | null {
    if (this.isEmpty()) {
      this.reset(); // 덱이 비어있으면 자동으로 리셋
    }
    return this.cards.pop() || null;
  }

  /**
   * 덱에 남은 카드 수를 반환합니다.
   */
  getRemainingCount(): number {
    return this.cards.length;
  }

  /**
   * 덱이 비어있는지 확인합니다.
   */
  isEmpty(): boolean {
    return this.cards.length === 0;
  }
}
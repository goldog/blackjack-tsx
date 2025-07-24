import type { Card as CardInterface, Suit, Rank } from '@/types/game';

/**
 * 카드 클래스
 * 개별 카드의 정보와 값을 관리합니다.
 */
export class Card implements CardInterface {
  public readonly suit: Suit;
  public readonly rank: Rank;
  public readonly value: number;

  constructor(suit: Suit, rank: Rank) {
    this.suit = suit;
    this.rank = rank;
    this.value = this.calculateValue();
  }

  /**
   * 카드의 기본 값을 계산합니다.
   * 에이스는 기본적으로 11로 설정되며, 핸드 계산 시 조정됩니다.
   */
  private calculateValue(): number {
    if (this.rank === 'A') {
      return 11; // 에이스는 기본적으로 11
    } else if (['J', 'Q', 'K'].includes(this.rank)) {
      return 10; // 페이스 카드는 10
    } else {
      return parseInt(this.rank); // 숫자 카드는 액면가
    }
  }

  /**
   * 카드의 문자열 표현을 반환합니다.
   */
  toString(): string {
    const suitSymbols = {
      hearts: '♥',
      diamonds: '♦',
      clubs: '♣',
      spades: '♠'
    };
    return `${this.rank}${suitSymbols[this.suit]}`;
  }
}
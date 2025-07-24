import type { Card as CardInterface, Suit, Rank } from '../types/game';

/**
 * 카드 클래스
 * 블랙잭 게임에서 사용되는 개별 카드를 나타냅니다.
 */
export class Card implements CardInterface {
  public readonly suit: Suit;
  public readonly rank: Rank;
  public readonly value: number;

  constructor(suit: Suit, rank: Rank) {
    this.suit = suit;
    this.rank = rank;
    this.value = this.calculateValue(rank);
  }

  /**
   * 카드 랭크에 따른 기본 값을 계산합니다.
   * 에이스는 기본적으로 11로 설정되며, 핸드 계산 시 조정됩니다.
   */
  private calculateValue(rank: Rank): number {
    switch (rank) {
      case 'A':
        return 11; // 에이스는 기본적으로 11, 필요시 1로 조정
      case 'J':
      case 'Q':
      case 'K':
        return 10; // 페이스 카드는 모두 10
      default:
        return parseInt(rank); // 숫자 카드는 액면가
    }
  }

  /**
   * 카드가 에이스인지 확인합니다.
   */
  public isAce(): boolean {
    return this.rank === 'A';
  }

  /**
   * 카드가 페이스 카드(J, Q, K)인지 확인합니다.
   */
  public isFaceCard(): boolean {
    return ['J', 'Q', 'K'].includes(this.rank);
  }

  /**
   * 카드의 문자열 표현을 반환합니다.
   */
  public toString(): string {
    const suitSymbols = {
      hearts: '♥',
      diamonds: '♦',
      clubs: '♣',
      spades: '♠'
    };
    
    return `${this.rank}${suitSymbols[this.suit]}`;
  }

  /**
   * 카드의 고유 식별자를 반환합니다.
   */
  public getId(): string {
    return `${this.suit}-${this.rank}`;
  }
}
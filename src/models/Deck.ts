import { Card } from './Card';
import type { Suit, Rank } from '../types/game';

/**
 * 덱 클래스
 * 표준 52장 카드 덱을 관리하고 셔플, 딜링, 리셋 기능을 제공합니다.
 */
export class Deck {
  private cards: Card[] = [];
  private readonly allSuits: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
  private readonly allRanks: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

  constructor() {
    this.initializeDeck();
    this.shuffle();
  }

  /**
   * 표준 52장 카드 덱을 초기화합니다.
   */
  private initializeDeck(): void {
    this.cards = [];
    
    for (const suit of this.allSuits) {
      for (const rank of this.allRanks) {
        this.cards.push(new Card(suit, rank));
      }
    }
  }

  /**
   * Fisher-Yates 알고리즘을 사용하여 덱을 셔플합니다.
   */
  public shuffle(): void {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  /**
   * 덱에서 카드 한 장을 딜링합니다.
   * 덱이 비어있으면 자동으로 새 덱을 생성하고 셔플합니다.
   * @returns 딜링된 카드 또는 null (덱이 비어있는 경우)
   */
  public dealCard(): Card | null {
    // 덱이 비어있으면 새 덱으로 리셋
    if (this.isEmpty()) {
      this.reset();
    }

    return this.cards.pop() || null;
  }

  /**
   * 덱에 남은 카드 수를 반환합니다.
   */
  public getRemainingCount(): number {
    return this.cards.length;
  }

  /**
   * 덱이 비어있는지 확인합니다.
   */
  public isEmpty(): boolean {
    return this.cards.length === 0;
  }

  /**
   * 덱을 새로운 52장 카드로 리셋하고 셔플합니다.
   */
  public reset(): void {
    this.initializeDeck();
    this.shuffle();
  }

  /**
   * 현재 덱의 모든 카드를 반환합니다 (디버깅용).
   * 실제 게임에서는 사용하지 않습니다.
   */
  public getAllCards(): Card[] {
    return [...this.cards]; // 복사본 반환
  }

  /**
   * 덱에서 특정 카드를 제거합니다 (테스트용).
   * @param targetCard 제거할 카드
   */
  public removeCard(targetCard: Card): boolean {
    const index = this.cards.findIndex(card => 
      card.suit === targetCard.suit && card.rank === targetCard.rank
    );
    
    if (index !== -1) {
      this.cards.splice(index, 1);
      return true;
    }
    
    return false;
  }

  /**
   * 덱의 상태 정보를 반환합니다.
   */
  public getStatus(): { remainingCards: number; isEmpty: boolean } {
    return {
      remainingCards: this.getRemainingCount(),
      isEmpty: this.isEmpty()
    };
  }
}
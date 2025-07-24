import { Card } from './Card';

/**
 * 핸드 클래스
 * 플레이어나 딜러의 카드 핸드를 관리합니다.
 */
export class Hand {
  private cards: Card[] = [];

  /**
   * 핸드에 카드를 추가합니다.
   * @param card 추가할 카드
   */
  public addCard(card: Card): void {
    this.cards.push(card);
  }

  /**
   * 핸드의 모든 카드를 반환합니다.
   * @returns 카드 배열의 복사본
   */
  public getCards(): Card[] {
    return [...this.cards];
  }

  /**
   * 핸드의 총 값을 계산합니다.
   * 에이스 값을 자동으로 조정하여 최적의 값을 반환합니다.
   * @returns 핸드의 총 값
   */
  public getValue(): number {
    let total = 0;
    let aceCount = 0;

    // 모든 카드의 기본 값을 합산하고 에이스 개수를 센다
    for (const card of this.cards) {
      total += card.value;
      if (card.isAce()) {
        aceCount++;
      }
    }

    // 에이스 값을 조정한다 (11에서 1로 변경)
    // 총합이 21을 초과하고 에이스가 있는 경우, 에이스를 1로 계산
    while (total > 21 && aceCount > 0) {
      total -= 10; // 에이스 값을 11에서 1로 변경 (차이는 10)
      aceCount--;
    }

    return total;
  }

  /**
   * 핸드가 블랙잭인지 확인합니다.
   * 블랙잭은 첫 두 카드로 정확히 21을 만드는 것입니다.
   * @returns 블랙잭 여부
   */
  public isBlackjack(): boolean {
    return this.cards.length === 2 && this.getValue() === 21;
  }

  /**
   * 핸드가 버스트(21 초과)인지 확인합니다.
   * @returns 버스트 여부
   */
  public isBust(): boolean {
    return this.getValue() > 21;
  }

  /**
   * 핸드에 소프트 에이스가 있는지 확인합니다.
   * 소프트 에이스는 11로 계산되는 에이스를 의미합니다.
   * @returns 소프트 에이스 존재 여부
   */
  public hasSoftAce(): boolean {
    const aces = this.cards.filter(card => card.isAce());
    if (aces.length === 0) return false;

    // 에이스를 모두 1로 계산했을 때의 값
    const hardValue = this.cards.reduce((sum, card) => {
      return sum + (card.isAce() ? 1 : card.value);
    }, 0);

    // 현재 값과 하드 값의 차이가 10이면 소프트 에이스가 있음
    return this.getValue() - hardValue === 10;
  }

  /**
   * 핸드의 카드 수를 반환합니다.
   * @returns 카드 수
   */
  public getCardCount(): number {
    return this.cards.length;
  }

  /**
   * 핸드를 비웁니다.
   */
  public clear(): void {
    this.cards = [];
  }

  /**
   * 핸드가 비어있는지 확인합니다.
   * @returns 빈 핸드 여부
   */
  public isEmpty(): boolean {
    return this.cards.length === 0;
  }

  /**
   * 핸드의 문자열 표현을 반환합니다.
   * @returns 핸드 정보 문자열
   */
  public toString(): string {
    const cardStrings = this.cards.map(card => card.toString()).join(', ');
    return `[${cardStrings}] (값: ${this.getValue()})`;
  }

  /**
   * 특정 인덱스의 카드를 반환합니다.
   * @param index 카드 인덱스
   * @returns 해당 인덱스의 카드 또는 undefined
   */
  public getCardAt(index: number): Card | undefined {
    return this.cards[index];
  }

  /**
   * 마지막 카드를 반환합니다.
   * @returns 마지막 카드 또는 undefined
   */
  public getLastCard(): Card | undefined {
    return this.cards[this.cards.length - 1];
  }
}
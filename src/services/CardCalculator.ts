import { Card } from '../models/Card';

/**
 * 카드 계산 서비스
 * 블랙잭 게임의 카드 값 계산과 관련된 유틸리티 함수들을 제공합니다.
 */
export class CardCalculator {
  /**
   * 카드 배열의 총 값을 계산합니다.
   * 에이스 값을 자동으로 조정하여 최적의 값을 반환합니다.
   * @param cards 계산할 카드 배열
   * @returns 카드들의 총 값
   */
  public static calculateHandValue(cards: Card[]): number {
    if (cards.length === 0) return 0;

    let total = 0;
    let aceCount = 0;

    // 모든 카드의 기본 값을 합산하고 에이스 개수를 센다
    for (const card of cards) {
      total += card.value;
      if (card.isAce()) {
        aceCount++;
      }
    }

    // 에이스 값을 조정한다
    return this.adjustAceValues(total, aceCount);
  }

  /**
   * 에이스 값을 조정합니다.
   * 총합이 21을 초과하는 경우 에이스를 11에서 1로 변경합니다.
   * @param total 현재 총합
   * @param aceCount 에이스 개수
   * @returns 조정된 총합
   */
  public static adjustAceValues(total: number, aceCount: number): number {
    // 총합이 21을 초과하고 에이스가 있는 경우, 에이스를 1로 계산
    while (total > 21 && aceCount > 0) {
      total -= 10; // 에이스 값을 11에서 1로 변경 (차이는 10)
      aceCount--;
    }

    return total;
  }

  /**
   * 카드들이 블랙잭을 구성하는지 확인합니다.
   * 블랙잭은 첫 두 카드로 정확히 21을 만드는 것입니다.
   * @param cards 확인할 카드 배열
   * @returns 블랙잭 여부
   */
  public static isBlackjack(cards: Card[]): boolean {
    if (cards.length !== 2) return false;
    
    const value = this.calculateHandValue(cards);
    return value === 21;
  }

  /**
   * 카드들이 내추럴 블랙잭을 구성하는지 확인합니다.
   * 내추럴 블랙잭은 에이스와 10값 카드(10, J, Q, K)의 조합입니다.
   * @param cards 확인할 카드 배열
   * @returns 내추럴 블랙잭 여부
   */
  public static isNaturalBlackjack(cards: Card[]): boolean {
    if (cards.length !== 2) return false;

    const hasAce = cards.some(card => card.isAce());
    const hasTenValue = cards.some(card => card.value === 10);

    return hasAce && hasTenValue;
  }

  /**
   * 핸드 값이 버스트(21 초과)인지 확인합니다.
   * @param value 확인할 핸드 값
   * @returns 버스트 여부
   */
  public static isBust(value: number): boolean {
    return value > 21;
  }

  /**
   * 카드들이 버스트 상태인지 확인합니다.
   * @param cards 확인할 카드 배열
   * @returns 버스트 여부
   */
  public static isHandBust(cards: Card[]): boolean {
    const value = this.calculateHandValue(cards);
    return this.isBust(value);
  }

  /**
   * 카드들에 소프트 에이스가 있는지 확인합니다.
   * 소프트 에이스는 11로 계산되는 에이스를 의미합니다.
   * @param cards 확인할 카드 배열
   * @returns 소프트 에이스 존재 여부
   */
  public static hasSoftAce(cards: Card[]): boolean {
    const aces = cards.filter(card => card.isAce());
    if (aces.length === 0) return false;

    // 에이스를 모두 1로 계산했을 때의 값
    const hardValue = cards.reduce((sum, card) => {
      return sum + (card.isAce() ? 1 : card.value);
    }, 0);

    // 현재 값과 하드 값의 차이가 10이면 소프트 에이스가 있음
    const currentValue = this.calculateHandValue(cards);
    return currentValue - hardValue === 10;
  }

  /**
   * 두 핸드를 비교하여 승자를 결정합니다.
   * @param playerCards 플레이어 카드
   * @param dealerCards 딜러 카드
   * @returns 비교 결과 ('player', 'dealer', 'push')
   */
  public static compareHands(playerCards: Card[], dealerCards: Card[]): 'player' | 'dealer' | 'push' {
    const playerValue = this.calculateHandValue(playerCards);
    const dealerValue = this.calculateHandValue(dealerCards);
    const playerBust = this.isBust(playerValue);
    const dealerBust = this.isBust(dealerValue);
    const playerBlackjack = this.isBlackjack(playerCards);
    const dealerBlackjack = this.isBlackjack(dealerCards);

    // 둘 다 버스트인 경우 딜러 승리
    if (playerBust && dealerBust) return 'dealer';
    
    // 플레이어만 버스트인 경우 딜러 승리
    if (playerBust) return 'dealer';
    
    // 딜러만 버스트인 경우 플레이어 승리
    if (dealerBust) return 'player';

    // 둘 다 블랙잭인 경우 무승부
    if (playerBlackjack && dealerBlackjack) return 'push';
    
    // 플레이어만 블랙잭인 경우 플레이어 승리
    if (playerBlackjack) return 'player';
    
    // 딜러만 블랙잭인 경우 딜러 승리
    if (dealerBlackjack) return 'dealer';

    // 값 비교
    if (playerValue > dealerValue) return 'player';
    if (dealerValue > playerValue) return 'dealer';
    
    // 같은 값인 경우 무승부
    return 'push';
  }

  /**
   * 핸드의 가능한 모든 값을 반환합니다.
   * 에이스가 있는 경우 소프트/하드 값을 모두 반환합니다.
   * @param cards 계산할 카드 배열
   * @returns 가능한 값들의 배열
   */
  public static getPossibleValues(cards: Card[]): number[] {
    if (cards.length === 0) return [0];

    const aces = cards.filter(card => card.isAce()).length;
    const nonAceValue = cards
      .filter(card => !card.isAce())
      .reduce((sum, card) => sum + card.value, 0);

    const values: number[] = [];

    // 에이스를 모두 1로 계산한 경우부터 하나씩 11로 바꿔가며 계산
    for (let acesAsEleven = 0; acesAsEleven <= aces; acesAsEleven++) {
      const acesAsOne = aces - acesAsEleven;
      const value = nonAceValue + (acesAsEleven * 11) + (acesAsOne * 1);
      
      // 21 이하인 값만 유효한 값으로 간주
      if (value <= 21) {
        values.push(value);
      }
    }

    // 모든 값이 21을 초과하는 경우, 최소값(모든 에이스를 1로 계산)을 반환
    if (values.length === 0) {
      values.push(nonAceValue + aces);
    }

    return values.sort((a, b) => b - a); // 내림차순 정렬
  }

  /**
   * 핸드의 최적 값을 반환합니다.
   * 21 이하의 값 중 가장 큰 값을 반환하고, 모든 값이 21을 초과하면 최소값을 반환합니다.
   * @param cards 계산할 카드 배열
   * @returns 최적 값
   */
  public static getBestValue(cards: Card[]): number {
    const possibleValues = this.getPossibleValues(cards);
    
    // 21 이하의 값 중 가장 큰 값을 찾는다
    const validValues = possibleValues.filter(value => value <= 21);
    
    if (validValues.length > 0) {
      return Math.max(...validValues);
    }
    
    // 모든 값이 21을 초과하면 최소값을 반환
    return Math.min(...possibleValues);
  }
}
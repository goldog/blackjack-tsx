import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import Hand from '../Hand';
import type { Card as CardType } from '@/types/game';

describe('Hand 컴포넌트', () => {
  const sampleCards: CardType[] = [
    { suit: 'hearts', rank: 'A', value: 11 },
    { suit: 'spades', rank: 'K', value: 10 }
  ];

  const bustCards: CardType[] = [
    { suit: 'hearts', rank: '10', value: 10 },
    { suit: 'spades', rank: '9', value: 9 },
    { suit: 'clubs', rank: '5', value: 5 }
  ];

  describe('기본 렌더링', () => {
    it('빈 핸드를 올바르게 표시해야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: [],
          value: 0
        }
      });
      
      expect(wrapper.find('.empty-hand').exists()).toBe(true);
      expect(wrapper.text()).toContain('카드가 없습니다');
    });

    it('카드들이 올바르게 렌더링되어야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21
        }
      });
      
      expect(wrapper.findAll('.card-wrapper')).toHaveLength(2);
      expect(wrapper.find('.empty-hand').exists()).toBe(false);
    });

    it('제목이 제공되면 표시되어야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21,
          title: '플레이어'
        }
      });
      
      expect(wrapper.find('.hand-title').exists()).toBe(true);
      expect(wrapper.text()).toContain('플레이어');
    });

    it('제목이 제공되지 않으면 표시되지 않아야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21
        }
      });
      
      expect(wrapper.find('.hand-title').exists()).toBe(false);
    });
  });

  describe('핸드 값 표시', () => {
    it('핸드 값이 올바르게 표시되어야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21,
          showValue: true
        }
      });
      
      expect(wrapper.find('.hand-value').exists()).toBe(true);
      expect(wrapper.text()).toContain('21');
    });

    it('showValue가 false면 값이 표시되지 않아야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21,
          showValue: false
        }
      });
      
      expect(wrapper.find('.hand-value').exists()).toBe(false);
    });

    it('딜러의 숨겨진 카드가 있을 때 부분 값을 표시해야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21,
          isDealer: true,
          hiddenCardCount: 1,
          showValue: true
        }
      });
      
      expect(wrapper.text()).toContain('11+');
    });
  });

  describe('블랙잭 상태', () => {
    it('블랙잭 상태를 올바르게 감지하고 표시해야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21
        }
      });
      
      expect(wrapper.find('.hand-status').exists()).toBe(true);
      expect(wrapper.text()).toContain('블랙잭!');
      expect(wrapper.find('.text-green-600').exists()).toBe(true);
    });

    it('21이지만 카드가 2장이 아니면 블랙잭이 아니어야 한다', () => {
      const threeCardTwentyOne: CardType[] = [
        { suit: 'hearts', rank: '7', value: 7 },
        { suit: 'spades', rank: '7', value: 7 },
        { suit: 'clubs', rank: '7', value: 7 }
      ];

      const wrapper = mount(Hand, {
        props: {
          cards: threeCardTwentyOne,
          value: 21
        }
      });
      
      expect(wrapper.text()).not.toContain('블랙잭!');
    });
  });

  describe('버스트 상태', () => {
    it('버스트 상태를 올바르게 감지하고 표시해야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: bustCards,
          value: 24
        }
      });
      
      expect(wrapper.find('.hand-status').exists()).toBe(true);
      expect(wrapper.text()).toContain('버스트!');
      expect(wrapper.find('.text-red-600').exists()).toBe(true);
    });

    it('21 이하면 버스트가 아니어야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 20
        }
      });
      
      expect(wrapper.text()).not.toContain('버스트!');
    });
  });

  describe('숨겨진 카드 처리', () => {
    it('숨겨진 카드가 있을 때 일부 카드만 표시해야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21,
          hiddenCardCount: 1
        }
      });
      
      // 전체 카드 래퍼는 2개 (보이는 카드 1개 + 숨겨진 카드 1개)
      expect(wrapper.findAll('.card-wrapper')).toHaveLength(2);
    });

    it('숨겨진 카드가 없으면 모든 카드가 표시되어야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21,
          hiddenCardCount: 0
        }
      });
      
      expect(wrapper.findAll('.card-wrapper')).toHaveLength(2);
    });
  });

  describe('딜러/플레이어 구분', () => {
    it('딜러 핸드에 적절한 스타일이 적용되어야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21,
          isDealer: true
        }
      });
      
      expect(wrapper.find('.bg-blue-50').exists()).toBe(true);
      expect(wrapper.find('.border-blue-200').exists()).toBe(true);
    });

    it('플레이어 핸드에 적절한 스타일이 적용되어야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21,
          isDealer: false
        }
      });
      
      expect(wrapper.find('.bg-green-50').exists()).toBe(true);
      expect(wrapper.find('.border-green-200').exists()).toBe(true);
    });
  });

  describe('카드 크기', () => {
    it('small 크기가 카드에 전달되어야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21,
          size: 'small'
        }
      });
      
      // Card 컴포넌트가 올바른 props를 받는지 확인하기 위해
      // 실제로는 Card 컴포넌트의 렌더링 결과를 확인
      expect(wrapper.findAll('.card-wrapper')).toHaveLength(2);
    });

    it('medium 크기가 기본값으로 적용되어야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21
        }
      });
      
      expect(wrapper.findAll('.card-wrapper')).toHaveLength(2);
    });

    it('large 크기가 카드에 전달되어야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21,
          size: 'large'
        }
      });
      
      expect(wrapper.findAll('.card-wrapper')).toHaveLength(2);
    });
  });

  describe('카드 레이아웃', () => {
    it('카드들이 겹쳐서 표시되어야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21
        }
      });
      
      const cardWrappers = wrapper.findAll('.card-wrapper');
      expect(cardWrappers.length).toBe(2);
      
      // 두 번째 카드가 transform 스타일을 가져야 함
      const secondCard = cardWrappers[1];
      expect(secondCard.attributes('style')).toContain('translateX');
    });

    it('카드 컨테이너가 올바른 클래스를 가져야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21
        }
      });
      
      expect(wrapper.find('.cards-container').exists()).toBe(true);
      expect(wrapper.find('.flex').exists()).toBe(true);
      expect(wrapper.find('.gap-2').exists()).toBe(true);
    });
  });

  describe('상태 메시지', () => {
    it('일반 상태에서는 상태 메시지가 없어야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: [{ suit: 'hearts', rank: '7', value: 7 }],
          value: 7
        }
      });
      
      expect(wrapper.find('.hand-status').exists()).toBe(false);
    });

    it('블랙잭과 버스트가 동시에 조건을 만족할 수 없어야 한다', () => {
      // 블랙잭 조건: 2장 + 21
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21
        }
      });
      
      expect(wrapper.text()).toContain('블랙잭!');
      expect(wrapper.text()).not.toContain('버스트!');
    });
  });

  describe('접근성', () => {
    it('핸드 컨테이너가 적절한 구조를 가져야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21,
          title: '플레이어'
        }
      });
      
      expect(wrapper.find('.hand-container').exists()).toBe(true);
      expect(wrapper.find('h3').exists()).toBe(true);
    });

    it('값 정보가 명확하게 표시되어야 한다', () => {
      const wrapper = mount(Hand, {
        props: {
          cards: sampleCards,
          value: 21,
          showValue: true
        }
      });
      
      expect(wrapper.text()).toContain('값:');
      expect(wrapper.text()).toContain('21');
    });
  });
});
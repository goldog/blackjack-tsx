import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import Card from '../Card';
import type { Card as CardType } from '@/types/game';

describe('Card 컴포넌트', () => {
  const sampleCard: CardType = {
    suit: 'hearts',
    rank: 'A',
    value: 11
  };

  describe('기본 렌더링', () => {
    it('카드가 제공되지 않으면 물음표를 표시해야 한다', () => {
      const wrapper = mount(Card);
      
      expect(wrapper.find('.card').exists()).toBe(true);
      expect(wrapper.text()).toContain('?');
    });

    it('카드 정보가 올바르게 표시되어야 한다', () => {
      const wrapper = mount(Card, {
        props: {
          card: sampleCard
        }
      });
      
      expect(wrapper.text()).toContain('A');
      expect(wrapper.text()).toContain('♥');
      expect(wrapper.find('.text-red-500').exists()).toBe(true);
    });

    it('각 무늬별로 올바른 심볼과 색상이 표시되어야 한다', () => {
      const testCases = [
        { suit: 'hearts', symbol: '♥', colorClass: 'text-red-500' },
        { suit: 'diamonds', symbol: '♦', colorClass: 'text-red-500' },
        { suit: 'clubs', symbol: '♣', colorClass: 'text-black' },
        { suit: 'spades', symbol: '♠', colorClass: 'text-black' }
      ] as const;

      testCases.forEach(({ suit, symbol, colorClass }) => {
        const card: CardType = { suit, rank: 'K', value: 10 };
        const wrapper = mount(Card, {
          props: { card }
        });

        expect(wrapper.text()).toContain('K');
        expect(wrapper.text()).toContain(symbol);
        expect(wrapper.find(`.${colorClass}`).exists()).toBe(true);
      });
    });
  });

  describe('숨겨진 카드', () => {
    it('isHidden이 true일 때 카드 뒷면을 표시해야 한다', () => {
      const wrapper = mount(Card, {
        props: {
          card: sampleCard,
          isHidden: true
        }
      });
      
      expect(wrapper.find('.card-back').exists()).toBe(true);
      expect(wrapper.find('.card').exists()).toBe(false);
      expect(wrapper.text()).not.toContain('A');
      expect(wrapper.text()).not.toContain('♥');
    });

    it('카드 뒷면에 패턴이 표시되어야 한다', () => {
      const wrapper = mount(Card, {
        props: {
          card: sampleCard,
          isHidden: true
        }
      });
      
      expect(wrapper.find('.bg-gradient-to-br').exists()).toBe(true);
      expect(wrapper.find('.from-blue-600').exists()).toBe(true);
      expect(wrapper.find('.to-blue-800').exists()).toBe(true);
    });
  });

  describe('카드 크기', () => {
    it('small 크기가 올바르게 적용되어야 한다', () => {
      const wrapper = mount(Card, {
        props: {
          card: sampleCard,
          size: 'small'
        }
      });
      
      expect(wrapper.find('.w-12').exists()).toBe(true);
      expect(wrapper.find('.h-16').exists()).toBe(true);
      expect(wrapper.find('.text-xs').exists()).toBe(true);
    });

    it('medium 크기가 기본값으로 적용되어야 한다', () => {
      const wrapper = mount(Card, {
        props: {
          card: sampleCard
        }
      });
      
      expect(wrapper.find('.w-16').exists()).toBe(true);
      expect(wrapper.find('.card-medium-height').exists()).toBe(true);
      expect(wrapper.find('.text-sm').exists()).toBe(true);
    });

    it('large 크기가 올바르게 적용되어야 한다', () => {
      const wrapper = mount(Card, {
        props: {
          card: sampleCard,
          size: 'large'
        }
      });
      
      expect(wrapper.find('.w-20').exists()).toBe(true);
      expect(wrapper.find('.h-28').exists()).toBe(true);
      expect(wrapper.find('.text-lg').exists()).toBe(true);
    });

    it('숨겨진 카드도 크기가 올바르게 적용되어야 한다', () => {
      const wrapper = mount(Card, {
        props: {
          card: sampleCard,
          isHidden: true,
          size: 'large'
        }
      });
      
      expect(wrapper.find('.w-20').exists()).toBe(true);
      expect(wrapper.find('.h-28').exists()).toBe(true);
    });

    it('medium 크기의 숨겨진 카드가 올바르게 적용되어야 한다', () => {
      const wrapper = mount(Card, {
        props: {
          card: sampleCard,
          isHidden: true
        }
      });
      
      expect(wrapper.find('.w-16').exists()).toBe(true);
      expect(wrapper.find('.card-medium-height').exists()).toBe(true);
    });
  });

  describe('카드 레이아웃', () => {
    it('카드에 상단 좌측과 하단 우측에 랭크와 무늬가 표시되어야 한다', () => {
      const wrapper = mount(Card, {
        props: {
          card: sampleCard
        }
      });
      
      const cardElement = wrapper.find('.card');
      expect(cardElement.exists()).toBe(true);
      
      // 상단 좌측과 하단 우측에 랭크가 표시되어야 함
      const rankElements = wrapper.findAll('.font-bold');
      expect(rankElements.length).toBeGreaterThanOrEqual(2);
    });

    it('중앙에 큰 무늬 심볼이 표시되어야 한다', () => {
      const wrapper = mount(Card, {
        props: {
          card: sampleCard
        }
      });
      
      expect(wrapper.find('.text-2xl').exists()).toBe(true);
      expect(wrapper.find('.text-center').exists()).toBe(true);
    });

    it('하단 우측 요소가 회전되어 표시되어야 한다', () => {
      const wrapper = mount(Card, {
        props: {
          card: sampleCard
        }
      });
      
      expect(wrapper.find('.rotate-180').exists()).toBe(true);
    });
  });

  describe('다양한 랭크 테스트', () => {
    it('숫자 카드가 올바르게 표시되어야 한다', () => {
      const numberCard: CardType = { suit: 'clubs', rank: '7', value: 7 };
      const wrapper = mount(Card, {
        props: { card: numberCard }
      });
      
      expect(wrapper.text()).toContain('7');
      expect(wrapper.text()).toContain('♣');
    });

    it('페이스 카드가 올바르게 표시되어야 한다', () => {
      const faceCards = ['J', 'Q', 'K'] as const;
      
      faceCards.forEach(rank => {
        const faceCard: CardType = { suit: 'spades', rank, value: 10 };
        const wrapper = mount(Card, {
          props: { card: faceCard }
        });
        
        expect(wrapper.text()).toContain(rank);
        expect(wrapper.text()).toContain('♠');
      });
    });

    it('10 카드가 올바르게 표시되어야 한다', () => {
      const tenCard: CardType = { suit: 'diamonds', rank: '10', value: 10 };
      const wrapper = mount(Card, {
        props: { card: tenCard }
      });
      
      expect(wrapper.text()).toContain('10');
      expect(wrapper.text()).toContain('♦');
    });
  });

  describe('스타일링', () => {
    it('기본 카드 스타일이 적용되어야 한다', () => {
      const wrapper = mount(Card, {
        props: {
          card: sampleCard
        }
      });
      
      expect(wrapper.find('.rounded-lg').exists()).toBe(true);
      expect(wrapper.find('.border-2').exists()).toBe(true);
      expect(wrapper.find('.border-gray-300').exists()).toBe(true);
      expect(wrapper.find('.bg-white').exists()).toBe(true);
      expect(wrapper.find('.shadow-md').exists()).toBe(true);
    });

    it('카드 뒷면 스타일이 적용되어야 한다', () => {
      const wrapper = mount(Card, {
        props: {
          card: sampleCard,
          isHidden: true
        }
      });
      
      expect(wrapper.find('.rounded-lg').exists()).toBe(true);
      expect(wrapper.find('.border-2').exists()).toBe(true);
      expect(wrapper.find('.border-gray-400').exists()).toBe(true);
      expect(wrapper.find('.shadow-md').exists()).toBe(true);
    });
  });
});
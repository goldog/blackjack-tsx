import { defineComponent, computed } from 'vue';
import type { Card as CardType, Suit } from '@/types/game';
import './Card.css';

interface CardProps {
  card?: CardType;
  isHidden?: boolean;
  size?: 'small' | 'medium' | 'large';
}

/**
 * 개별 카드를 표시하는 TSX 컴포넌트
 * 요구사항 3.1: 카드 값과 무늬 표시
 * 요구사항 6.1: TSX 컴포넌트 구현
 * 요구사항 6.4: 뒤집힌 카드 표시 지원
 */
export default defineComponent({
  name: 'Card',
  props: {
    card: {
      type: Object as () => CardType | undefined,
      default: undefined
    },
    isHidden: {
      type: Boolean,
      default: false
    },
    size: {
      type: String as () => 'small' | 'medium' | 'large',
      default: 'medium'
    }
  },
  setup(props: CardProps) {
    // 무늬별 유니코드 심볼
    const suitSymbols: Record<Suit, string> = {
      hearts: '♥',
      diamonds: '♦',
      clubs: '♣',
      spades: '♠'
    };

    // 무늬별 색상 클래스
    const suitColors: Record<Suit, string> = {
      hearts: 'text-red-500',
      diamonds: 'text-red-500',
      clubs: 'text-black',
      spades: 'text-black'
    };

    // 카드 크기별 클래스
    const sizeClasses = computed(() => {
      const baseClasses = 'card rounded-lg border-2 border-gray-300 bg-white shadow-md flex flex-col justify-between p-2';
      
      switch (props.size) {
        case 'small':
          return `${baseClasses} w-12 h-16 text-xs`;
        case 'large':
          return `${baseClasses} w-20 h-28 text-lg`;
        default: // medium
          return `${baseClasses} w-16 text-sm card-medium-height`;
      }
    });

    // 카드 뒷면 클래스
    const hiddenCardClasses = computed(() => {
      const baseClasses = 'card-back rounded-lg border-2 border-gray-400 shadow-md flex items-center justify-center';
      const bgPattern = 'bg-gradient-to-br from-blue-600 to-blue-800';
      
      switch (props.size) {
        case 'small':
          return `${baseClasses} ${bgPattern} w-12 h-16`;
        case 'large':
          return `${baseClasses} ${bgPattern} w-20 h-28`;
        default: // medium
          return `${baseClasses} ${bgPattern} w-16 card-medium-height`;
      }
    });

    // 카드 표시 내용
    const cardContent = computed(() => {
      if (!props.card) return null;
      
      return {
        rank: props.card.rank,
        suit: suitSymbols[props.card.suit],
        color: suitColors[props.card.suit]
      };
    });

    // 카드 뒷면 패턴
    const renderCardBack = () => (
      <div class={hiddenCardClasses.value}>
        <div class="text-white text-center">
          <div class="text-xs opacity-75">🂠</div>
        </div>
      </div>
    );

    // 카드 앞면
    const renderCardFront = () => {
      if (!cardContent.value) {
        return (
          <div class={sizeClasses.value}>
            <div class="text-center text-gray-400">?</div>
          </div>
        );
      }

      const { rank, suit, color } = cardContent.value;

      return (
        <div class={sizeClasses.value}>
          {/* 상단 좌측 */}
          <div class={`${color} font-bold leading-none`}>
            <div>{rank}</div>
            <div class="text-xs">{suit}</div>
          </div>
          
          {/* 중앙 무늬 */}
          <div class={`${color} text-center flex-1 flex items-center justify-center`}>
            <span class="text-2xl">{suit}</span>
          </div>
          
          {/* 하단 우측 (뒤집힌 형태) */}
          <div class={`${color} font-bold leading-none self-end transform rotate-180`}>
            <div>{rank}</div>
            <div class="text-xs">{suit}</div>
          </div>
        </div>
      );
    };

    return () => {
      // 숨겨진 카드인 경우 뒷면 표시
      if (props.isHidden) {
        return renderCardBack();
      }

      // 일반 카드 표시
      return renderCardFront();
    };
  }
});
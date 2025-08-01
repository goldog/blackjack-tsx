import { defineComponent, computed } from 'vue';
import Card from './Card';
import type { Card as CardType } from '@/types/game';
import './Hand.css';

interface HandProps {
  cards: CardType[];
  title?: string;
  value?: number;
  isDealer?: boolean;
  hiddenCardCount?: number;
  showValue?: boolean;
  size?: 'small' | 'medium' | 'large';
}

/**
 * 플레이어/딜러 핸드를 표시하는 TSX 컴포넌트
 * 요구사항 6.1: TSX 컴포넌트 구현
 * 요구사항 6.3: 카드 목록 렌더링 및 핸드 값 표시
 * 요구사항 6.4: 블랙잭/버스트 상태 표시, 딜러 숨겨진 카드 처리
 */
export default defineComponent({
  name: 'Hand',
  props: {
    cards: {
      type: Array as () => CardType[],
      required: true
    },
    title: {
      type: String,
      default: ''
    },
    value: {
      type: Number,
      default: 0
    },
    isDealer: {
      type: Boolean,
      default: false
    },
    hiddenCardCount: {
      type: Number,
      default: 0
    },
    showValue: {
      type: Boolean,
      default: true
    },
    size: {
      type: String as () => 'small' | 'medium' | 'large',
      default: 'medium'
    }
  },
  setup(props: HandProps) {
    // 표시할 카드들 (숨겨진 카드 제외)
    const visibleCards = computed(() => {
      if (props.hiddenCardCount > 0) {
        return props.cards.slice(0, props.cards.length - props.hiddenCardCount);
      }
      return props.cards;
    });

    // 숨겨진 카드들
    const hiddenCards = computed(() => {
      if (props.hiddenCardCount > 0) {
        return props.cards.slice(-props.hiddenCardCount);
      }
      return [];
    });

    // 핸드 상태 확인
    const isBlackjack = computed(() => {
      return props.cards.length === 2 && props.value === 21;
    });

    const isBust = computed(() => {
      return props.value > 21;
    });

    // 핸드 상태 메시지
    const statusMessage = computed(() => {
      if (isBlackjack.value) {
        return '블랙잭!';
      }
      if (isBust.value) {
        return '버스트!';
      }
      return '';
    });

    // 상태별 색상 클래스
    const statusColorClass = computed(() => {
      if (isBlackjack.value) {
        return 'text-green-600 font-bold';
      }
      if (isBust.value) {
        return 'text-red-600 font-bold';
      }
      return '';
    });

    // 핸드 값 표시 텍스트
    const valueText = computed(() => {
      if (!props.showValue) return '';
      
      if (props.hiddenCardCount > 0 && props.isDealer) {
        // 딜러의 숨겨진 카드가 있는 경우 표시 가능한 값만 보여줌
        const visibleValue = visibleCards.value.reduce((sum, card) => sum + card.value, 0);
        return `${visibleValue}+`;
      }
      
      return props.value.toString();
    });

    // 컨테이너 클래스
    const containerClasses = computed(() => {
      const baseClasses = 'hand-container p-4 rounded-lg bg-gray-50 border border-gray-200';
      
      if (props.isDealer) {
        return `${baseClasses} bg-blue-50 border-blue-200`;
      }
      
      return `${baseClasses} bg-green-50 border-green-200`;
    });

    // 카드 컨테이너 클래스
    const cardsContainerClasses = computed(() => {
      return 'cards-container flex flex-wrap gap-2 justify-center items-center min-h-[6rem]';
    });

    // 제목 렌더링
    const renderTitle = () => {
      if (!props.title) return null;
      
      return (
        <div class="hand-title mb-3">
          <h3 class="text-lg font-semibold text-gray-800">{props.title}</h3>
        </div>
      );
    };

    // 핸드 값 및 상태 렌더링
    const renderValueAndStatus = () => {
      if (!props.showValue && !statusMessage.value) return null;
      
      return (
        <div class="hand-info mt-3 text-center">
          {props.showValue && (
            <div class="hand-value">
              <span class="text-sm text-gray-600 mr-2">값:</span>
              <span class="text-lg font-bold text-gray-800">{valueText.value}</span>
            </div>
          )}
          {statusMessage.value && (
            <div class={`hand-status mt-1 ${statusColorClass.value}`}>
              {statusMessage.value}
            </div>
          )}
        </div>
      );
    };

    // 카드들 렌더링
    const renderCards = () => {
      if (props.cards.length === 0) {
        return (
          <div class="empty-hand text-center text-gray-500 py-8">
            <div class="text-4xl mb-2">🃏</div>
            <div>카드가 없습니다</div>
          </div>
        );
      }

      return (
        <div class={cardsContainerClasses.value}>
          {/* 보이는 카드들 */}
          {visibleCards.value.map((card, index) => (
            <div
              key={`visible-${index}`}
              class="card-wrapper transition-all duration-300 ease-in-out"
              style={{
                transform: `translateX(${index * -8}px)`,
                zIndex: index
              }}
            >
              <Card
                card={card}
                size={props.size}
                isHidden={false}
              />
            </div>
          ))}
          
          {/* 숨겨진 카드들 */}
          {hiddenCards.value.map((card, index) => (
            <div
              key={`hidden-${index}`}
              class="card-wrapper transition-all duration-300 ease-in-out"
              style={{
                transform: `translateX(${(visibleCards.value.length + index) * -8}px)`,
                zIndex: visibleCards.value.length + index
              }}
            >
              <Card
                card={card}
                size={props.size}
                isHidden={true}
              />
            </div>
          ))}
        </div>
      );
    };

    return () => (
      <div class={containerClasses.value}>
        {renderTitle()}
        {renderCards()}
        {renderValueAndStatus()}
      </div>
    );
  }
});
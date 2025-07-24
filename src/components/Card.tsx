import { defineComponent } from 'vue';
import type { Card as CardType } from '@/types/game';

// 카드 컴포넌트 Props 인터페이스
interface CardProps {
  card?: CardType;
  hidden?: boolean;
}

/**
 * 개별 카드를 표시하는 TSX 컴포넌트
 */
export default defineComponent<CardProps>({
  name: 'Card',
  props: {
    card: {
      type: Object as () => CardType | undefined,
      required: false
    },
    hidden: {
      type: Boolean,
      default: false
    }
  },
  setup(props) {
    // 무늬 심볼 매핑
    const suitSymbols = {
      hearts: '♥',
      diamonds: '♦',
      clubs: '♣',
      spades: '♠'
    };

    // 카드 색상 결정
    const getCardColor = (suit: string) => {
      return suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black';
    };

    return () => (
      <div class={[
        'card',
        {
          'card--hidden': props.hidden,
          [`card--${props.card?.suit}`]: props.card?.suit,
          [`card--${getCardColor(props.card?.suit || '')}`]: props.card?.suit
        }
      ]}>
        {props.hidden ? (
          <div class="card__back">
            <div class="card__pattern">🂠</div>
          </div>
        ) : (
          <div class="card__front">
            <div class="card__rank">{props.card?.rank}</div>
            <div class="card__suit">
              {props.card?.suit ? suitSymbols[props.card.suit] : ''}
            </div>
            <div class="card__value">{props.card?.value}</div>
          </div>
        )}
      </div>
    );
  }
});
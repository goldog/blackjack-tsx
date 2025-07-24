import { defineComponent, computed } from 'vue';
import Card from './Card';
import { useBlackjack } from '@/composables/useBlackjack';
import type { Player } from '@/types/game';

// 핸드 컴포넌트 Props 인터페이스
interface HandProps {
  player: Player;
}

/**
 * 플레이어나 딜러의 핸드를 표시하는 TSX 컴포넌트
 */
export default defineComponent<HandProps>({
  name: 'Hand',
  props: {
    player: {
      type: String as () => Player,
      required: true
    }
  },
  setup(props) {
    const { playerHand, dealerHand, dealerHiddenCard } = useBlackjack();

    // 현재 플레이어의 핸드 선택
    const currentHand = computed(() => 
      props.player === 'player' ? playerHand.value : dealerHand.value
    );

    // 플레이어 이름 표시
    const playerName = computed(() => 
      props.player === 'player' ? '플레이어' : '딜러'
    );

    // 핸드 상태 메시지
    const handStatus = computed(() => {
      const hand = currentHand.value;
      if (hand.isBlackjack()) {
        return '블랙잭!';
      } else if (hand.isBust()) {
        return '버스트!';
      }
      return '';
    });

    return () => (
      <div class={[
        'hand',
        `hand--${props.player}`,
        {
          'hand--blackjack': currentHand.value.isBlackjack(),
          'hand--bust': currentHand.value.isBust()
        }
      ]}>
        <div class="hand__header">
          <h3 class="hand__title">{playerName.value}</h3>
          <div class="hand__value">
            값: {currentHand.value.getValue()}
          </div>
          {handStatus.value && (
            <div class="hand__status">{handStatus.value}</div>
          )}
        </div>
        
        <div class="hand__cards">
          {currentHand.value.getCards().map((card, index) => (
            <Card 
              key={`${card.suit}-${card.rank}-${index}`}
              card={card}
              hidden={
                props.player === 'dealer' && 
                index === 1 && 
                dealerHiddenCard.value
              }
            />
          ))}
        </div>
      </div>
    );
  }
});
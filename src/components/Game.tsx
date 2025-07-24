import { defineComponent, onMounted } from 'vue';
import Hand from './Hand';
import Controls from './Controls';
import { useBlackjack } from '@/composables/useBlackjack';

/**
 * 메인 게임 컴포넌트
 * 전체 블랙잭 게임 UI를 관리합니다.
 */
export default defineComponent({
  name: 'Game',
  setup() {
    const {
      gameResult,
      getResultMessage,
      isGameOver,
      initializeGame
    } = useBlackjack();

    // 컴포넌트 마운트 시 게임 초기화
    onMounted(() => {
      initializeGame();
    });

    return () => (
      <div class="game">
        <div class="game__header">
          <h1 class="game__title">블랙잭</h1>
        </div>

        <div class="game__content">
          {/* 딜러 핸드 */}
          <div class="game__dealer">
            <Hand player="dealer" />
          </div>

          {/* 게임 결과 표시 */}
          {isGameOver.value && gameResult.value && (
            <div class="game__result">
              <div class="result-message">
                {getResultMessage.value}
              </div>
            </div>
          )}

          {/* 플레이어 핸드 */}
          <div class="game__player">
            <Hand player="player" />
          </div>

          {/* 게임 컨트롤 */}
          <div class="game__controls">
            <Controls />
          </div>
        </div>
      </div>
    );
  }
});
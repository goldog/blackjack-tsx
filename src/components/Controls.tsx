import { defineComponent } from 'vue';
import { useBlackjack } from '@/composables/useBlackjack';

/**
 * 게임 컨트롤 버튼들을 관리하는 TSX 컴포넌트
 */
export default defineComponent({
  name: 'Controls',
  setup() {
    const {
      gameState,
      isPlayerTurn,
      isGameOver,
      isWaiting,
      deckCount,
      startNewGame,
      hit,
      stand,
      newRound
    } = useBlackjack();

    // 버튼 클릭 핸들러들
    const handleHit = () => {
      console.log('히트 버튼 클릭');
      hit();
    };

    const handleStand = () => {
      console.log('스탠드 버튼 클릭');
      stand();
    };

    const handleNewGame = () => {
      console.log('새 게임 버튼 클릭');
      startNewGame();
    };

    const handleNewRound = () => {
      console.log('새 라운드 버튼 클릭');
      newRound();
    };

    return () => (
      <div class="controls">
        <div class="controls__actions">
          {/* 플레이어 턴일 때 액션 버튼들 */}
          {isPlayerTurn.value && (
            <div class="controls__player-actions">
              <button 
                class="btn btn--hit"
                onClick={handleHit}
              >
                히트
              </button>
              <button 
                class="btn btn--stand"
                onClick={handleStand}
              >
                스탠드
              </button>
            </div>
          )}

          {/* 게임 대기 중일 때 새 게임 버튼 */}
          {isWaiting.value && (
            <button 
              class="btn btn--new-game"
              onClick={handleNewGame}
            >
              새 게임
            </button>
          )}

          {/* 게임 종료 후 새 라운드 버튼 */}
          {isGameOver.value && (
            <button 
              class="btn btn--new-round"
              onClick={handleNewRound}
            >
              새 라운드
            </button>
          )}
        </div>

        {/* 게임 정보 표시 */}
        <div class="controls__info">
          <div class="deck-info">
            <span class="deck-info__label">남은 카드:</span>
            <span class="deck-info__count">{deckCount.value}</span>
          </div>
          <div class="game-state">
            <span class="game-state__label">게임 상태:</span>
            <span class="game-state__value">{gameState.value}</span>
          </div>
        </div>
      </div>
    );
  }
});
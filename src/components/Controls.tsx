import { defineComponent, computed } from 'vue';
import { useBlackjack } from '@/composables/useBlackjack';
import './Controls.css';

/**
 * 게임 컨트롤을 위한 TSX 컴포넌트
 * 요구사항 1.2: 히트/스탠드 버튼 구현
 * 요구사항 1.5: 새 게임/새 라운드 버튼 구현
 * 요구사항 3.5: 덱 정보 표시 (남은 카드 수)
 * 요구사항 5.5: 게임 상태 표시
 * 요구사항 6.2: 게임 컨트롤 UI
 */
export default defineComponent({
  name: 'Controls',
  setup() {
    const {
      gameState,
      isPlayerTurn,
      isGameOver,
      isWaiting,
      canHit,
      canStand,
      canStartGame,
      canStartNewRound,
      shouldShuffleDeck,
      deckCount,
      resultMessage,
      startNewGame,
      hit,
      stand,
      newRound,
      resetGame
    } = useBlackjack();

    // 게임 상태 메시지
    const gameStateMessage = computed(() => {
      switch (gameState.value) {
        case 'waiting':
          return '게임을 시작하세요';
        case 'dealing':
          return '카드를 딜링 중...';
        case 'player-turn':
          return '당신의 차례입니다';
        case 'dealer-turn':
          return '딜러의 차례입니다';
        case 'game-over':
          return resultMessage.value || '게임 종료';
        default:
          return '';
      }
    });

    // 덱 상태 메시지
    const deckStatusMessage = computed(() => {
      if (shouldShuffleDeck.value) {
        return '덱 셔플 권장';
      }
      if (deckCount.value < 20) {
        return '카드 부족';
      }
      return '정상';
    });

    // 덱 상태 색상 클래스
    const deckStatusColorClass = computed(() => {
      if (shouldShuffleDeck.value) {
        return 'text-orange-600';
      }
      if (deckCount.value < 20) {
        return 'text-red-600';
      }
      return 'text-green-600';
    });

    // 버튼 클릭 핸들러들
    const handleHit = () => {
      if (canHit.value) {
        hit();
      }
    };

    const handleStand = () => {
      if (canStand.value) {
        stand();
      }
    };

    const handleNewGame = () => {
      if (canStartGame.value) {
        startNewGame();
      }
    };

    const handleNewRound = () => {
      if (canStartNewRound.value) {
        newRound();
      }
    };

    const handleResetGame = () => {
      resetGame();
    };

    // 플레이어 액션 버튼들 렌더링
    const renderPlayerActions = () => {
      if (!isPlayerTurn.value) return null;

      return (
        <div class="controls__player-actions">
          <button 
            class={`btn btn--hit ${!canHit.value ? 'btn--disabled' : ''}`}
            onClick={handleHit}
            disabled={!canHit.value}
            title="카드를 한 장 더 받습니다"
          >
            <span class="btn__icon">🃏</span>
            <span class="btn__text">히트</span>
          </button>
          
          <button 
            class={`btn btn--stand ${!canStand.value ? 'btn--disabled' : ''}`}
            onClick={handleStand}
            disabled={!canStand.value}
            title="더 이상 카드를 받지 않습니다"
          >
            <span class="btn__icon">✋</span>
            <span class="btn__text">스탠드</span>
          </button>
        </div>
      );
    };

    // 게임 관리 버튼들 렌더링
    const renderGameActions = () => {
      return (
        <div class="controls__game-actions">
          {/* 새 게임 버튼 */}
          {canStartGame.value && (
            <button 
              class="btn btn--new-game"
              onClick={handleNewGame}
              title="새로운 게임을 시작합니다"
            >
              <span class="btn__icon">🎮</span>
              <span class="btn__text">새 게임</span>
            </button>
          )}

          {/* 새 라운드 버튼 */}
          {canStartNewRound.value && (
            <button 
              class="btn btn--new-round"
              onClick={handleNewRound}
              title="같은 덱으로 새 라운드를 시작합니다"
            >
              <span class="btn__icon">🔄</span>
              <span class="btn__text">새 라운드</span>
            </button>
          )}

          {/* 게임 리셋 버튼 */}
          {(isGameOver.value || shouldShuffleDeck.value) && (
            <button 
              class="btn btn--reset"
              onClick={handleResetGame}
              title="게임을 완전히 리셋하고 새 덱을 사용합니다"
            >
              <span class="btn__icon">🔀</span>
              <span class="btn__text">덱 셔플</span>
            </button>
          )}
        </div>
      );
    };

    // 게임 정보 렌더링
    const renderGameInfo = () => {
      return (
        <div class="controls__info">
          {/* 게임 상태 */}
          <div class="info-item game-status">
            <div class="info-item__label">상태</div>
            <div class="info-item__value">{gameStateMessage.value}</div>
          </div>

          {/* 덱 정보 */}
          <div class="info-item deck-info">
            <div class="info-item__label">남은 카드</div>
            <div class="info-item__value">
              <span class="deck-count">{deckCount.value}</span>
              <span class="deck-total">/52</span>
            </div>
            <div class={`info-item__status ${deckStatusColorClass.value}`}>
              {deckStatusMessage.value}
            </div>
          </div>

          {/* 진행률 바 */}
          <div class="info-item deck-progress">
            <div class="progress-bar">
              <div 
                class="progress-bar__fill"
                style={{
                  width: `${(deckCount.value / 52) * 100}%`,
                  backgroundColor: deckCount.value < 20 ? '#ef4444' : 
                                  deckCount.value < 30 ? '#f59e0b' : '#22c55e'
                }}
              />
            </div>
          </div>
        </div>
      );
    };

    return () => (
      <div class="controls">
        {/* 액션 버튼 영역 */}
        <div class="controls__actions">
          {renderPlayerActions()}
          {renderGameActions()}
        </div>

        {/* 게임 정보 영역 */}
        {renderGameInfo()}
      </div>
    );
  }
});
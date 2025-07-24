# 설계 문서

## 개요

블랙잭 게임은 Vue 3/TypeScript/TSX 기반의 웹 애플리케이션으로 구현됩니다. 게임은 모듈화된 아키텍처를 사용하여 카드 관리, 게임 로직, UI 컴포넌트를 분리합니다. 상태 관리는 Vue 3의 Composition API와 Pinia를 활용하여 구현됩니다.

## 아키텍처

### 전체 구조
```
src/
├── components/          # UI 컴포넌트 (TSX)
│   ├── Game.tsx        # 메인 게임 컴포넌트
│   ├── Card.tsx        # 카드 표시 컴포넌트
│   ├── Hand.tsx        # 핸드 표시 컴포넌트
│   └── Controls.tsx    # 게임 컨트롤 버튼
├── models/             # 데이터 모델
│   ├── Card.ts         # 카드 모델
│   ├── Deck.ts         # 덱 모델
│   └── Hand.ts         # 핸드 모델
├── services/           # 비즈니스 로직
│   ├── GameEngine.ts   # 게임 엔진
│   └── CardCalculator.ts # 카드 계산 로직
├── stores/             # Pinia 스토어
│   └── gameStore.ts    # 게임 상태 관리 스토어
├── composables/        # Vue 컴포저블
│   └── useBlackjack.ts # 게임 로직 컴포저블
└── types/              # TypeScript 타입 정의
    └── game.ts         # 게임 관련 타입
```

### 데이터 흐름
1. 사용자 액션 → Vue TSX 컴포넌트
2. TSX 컴포넌트 → Pinia 스토어 액션
3. 스토어 액션 → 게임 엔진 서비스
4. 게임 엔진 → 모델 업데이트
5. 모델 변경 → 반응형 상태 업데이트 → UI 리렌더링

## 구성 요소 및 인터페이스

### 1. 데이터 모델

#### Card 모델
```typescript
interface Card {
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades';
  rank: 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';
  value: number; // 계산된 값 (A는 1 또는 11)
}
```

#### Deck 모델
```typescript
class Deck {
  private cards: Card[];
  
  constructor();
  shuffle(): void;
  dealCard(): Card | null;
  getRemainingCount(): number;
  isEmpty(): boolean;
  reset(): void;
}
```

#### Hand 모델
```typescript
class Hand {
  private cards: Card[];
  
  addCard(card: Card): void;
  getCards(): Card[];
  getValue(): number;
  isBlackjack(): boolean;
  isBust(): boolean;
  clear(): void;
}
```

### 2. 게임 엔진

#### GameEngine 서비스
```typescript
class GameEngine {
  private deck: Deck;
  private playerHand: Hand;
  private dealerHand: Hand;
  private gameState: GameState;
  
  startNewGame(): void;
  playerHit(): void;
  playerStand(): void;
  dealerPlay(): void;
  determineWinner(): GameResult;
  resetRound(): void;
}
```

#### CardCalculator 서비스
```typescript
class CardCalculator {
  static calculateHandValue(cards: Card[]): number;
  static adjustAceValues(cards: Card[]): number;
  static isBlackjack(cards: Card[]): boolean;
  static isBust(value: number): boolean;
}
```

### 3. 상태 관리

#### 게임 상태 타입
```typescript
type GameState = 'waiting' | 'dealing' | 'player-turn' | 'dealer-turn' | 'game-over';

type GameResult = 'player-win' | 'dealer-win' | 'push' | 'player-blackjack' | 'dealer-blackjack';

interface GameContext {
  deck: Deck;
  playerHand: Hand;
  dealerHand: Hand;
  gameState: GameState;
  gameResult: GameResult | null;
  dealerHiddenCard: boolean;
}
```

#### Pinia 게임 스토어
```typescript
export const useGameStore = defineStore('game', () => {
  const deck = ref(new Deck());
  const playerHand = ref(new Hand());
  const dealerHand = ref(new Hand());
  const gameState = ref<GameState>('waiting');
  const gameResult = ref<GameResult | null>(null);
  const dealerHiddenCard = ref(true);
  
  const startNewGame = () => { /* ... */ };
  const hit = () => { /* ... */ };
  const stand = () => { /* ... */ };
  const newRound = () => { /* ... */ };
  
  return {
    // state
    deck, playerHand, dealerHand, gameState, gameResult, dealerHiddenCard,
    // actions
    startNewGame, hit, stand, newRound
  };
});
```

#### useBlackjack 컴포저블
```typescript
export const useBlackjack = () => {
  const gameStore = useGameStore();
  const gameEngine = new GameEngine();
  
  const initializeGame = () => { /* ... */ };
  const playerAction = (action: 'hit' | 'stand') => { /* ... */ };
  
  return {
    ...storeToRefs(gameStore),
    actions: gameStore,
    initializeGame,
    playerAction
  };
};
```

### 4. UI 컴포넌트 (TSX)

#### Game.tsx 컴포넌트 (메인)
```typescript
export default defineComponent({
  name: 'Game',
  setup() {
    const { gameState, gameResult, initializeGame } = useBlackjack();
    
    return () => (
      <div class="game-container">
        <Hand player="dealer" />
        <Hand player="player" />
        <Controls />
        {gameResult.value && <GameResult />}
      </div>
    );
  }
});
```

#### Card.tsx 컴포넌트
```typescript
interface CardProps {
  card?: Card;
  hidden?: boolean;
}

export default defineComponent<CardProps>({
  name: 'Card',
  props: ['card', 'hidden'],
  setup(props) {
    return () => (
      <div class={['card', { 'card--hidden': props.hidden }]}>
        {props.hidden ? '?' : `${props.card?.rank}${props.card?.suit}`}
      </div>
    );
  }
});
```

#### Hand.tsx 컴포넌트
```typescript
interface HandProps {
  player: 'player' | 'dealer';
}

export default defineComponent<HandProps>({
  name: 'Hand',
  props: ['player'],
  setup(props) {
    const { playerHand, dealerHand, dealerHiddenCard } = useBlackjack();
    
    const hand = computed(() => 
      props.player === 'player' ? playerHand.value : dealerHand.value
    );
    
    return () => (
      <div class={`hand hand--${props.player}`}>
        <h3>{props.player === 'player' ? '플레이어' : '딜러'}</h3>
        <div class="cards">
          {hand.value.getCards().map((card, index) => (
            <Card 
              key={`${card.suit}-${card.rank}`}
              card={card}
              hidden={props.player === 'dealer' && index === 1 && dealerHiddenCard.value}
            />
          ))}
        </div>
        <div class="hand-value">값: {hand.value.getValue()}</div>
      </div>
    );
  }
});
```

#### Controls.tsx 컴포넌트
```typescript
export default defineComponent({
  name: 'Controls',
  setup() {
    const { gameState, hit, stand, startNewGame, newRound, deck } = useBlackjack();
    
    return () => (
      <div class="controls">
        {gameState.value === 'player-turn' && (
          <>
            <button onClick={hit}>히트</button>
            <button onClick={stand}>스탠드</button>
          </>
        )}
        {gameState.value === 'waiting' && (
          <button onClick={startNewGame}>새 게임</button>
        )}
        {gameState.value === 'game-over' && (
          <button onClick={newRound}>새 라운드</button>
        )}
        <div class="deck-info">
          남은 카드: {deck.value.getRemainingCount()}
        </div>
      </div>
    );
  }
});
```

## 데이터 모델

### 카드 표현
- 각 카드는 suit(무늬)와 rank(숫자/문자)로 구성
- 에이스는 동적으로 1 또는 11로 계산
- 페이스 카드(J, Q, K)는 모두 10으로 계산

### 덱 관리
- 표준 52장 카드 덱 사용
- 카드가 나누어지면 덱에서 제거
- 덱이 비워지면 자동으로 새 덱으로 리셋
- 카드 카운팅을 위한 남은 카드 수 추적

### 핸드 계산
- 에이스 값 자동 조정 (소프트/하드 핸드)
- 블랙잭 감지 (첫 두 카드로 21)
- 버스트 감지 (21 초과)

## 오류 처리

### 게임 상태 오류
- 잘못된 게임 상태에서의 액션 방지
- 빈 덱에서 카드 요청 시 자동 리셋
- 유효하지 않은 카드 데이터 처리

### UI 오류 처리
- 네트워크 오류 시 로컬 상태 유지
- 컴포넌트 렌더링 오류 경계 설정
- 사용자 입력 검증

### 복구 메커니즘
- 게임 상태 초기화 기능
- 오류 발생 시 이전 상태로 롤백
- 사용자에게 명확한 오류 메시지 제공

## 테스트 전략

### 단위 테스트
- 각 모델 클래스의 메서드 테스트
- 카드 계산 로직 테스트
- 게임 엔진 로직 테스트

### 통합 테스트
- 게임 플로우 전체 테스트
- 컴포넌트 간 상호작용 테스트
- 상태 관리 훅 테스트

### E2E 테스트
- 전체 게임 시나리오 테스트
- 사용자 인터랙션 시뮬레이션
- 다양한 게임 결과 시나리오 테스트

### 테스트 도구
- Vitest: 단위 테스트 및 통합 테스트 (Vue 3 최적화)
- Vue Test Utils: Vue 컴포넌트 테스트
- Cypress: E2E 테스트

## 성능 고려사항

### 렌더링 최적화
- Vue 3의 Proxy 기반 반응성 시스템 활용
- computed와 watchEffect를 통한 효율적인 상태 추적
- v-memo 디렉티브를 사용한 불필요한 리렌더링 방지
- 카드 애니메이션 최적화

### 메모리 관리
- 게임 종료 시 상태 정리
- 컴포넌트 언마운트 시 이벤트 리스너 정리
- Pinia 스토어의 적절한 상태 관리

### 사용자 경험
- Vue Transition을 활용한 카드 딜링 애니메이션
- 부드러운 상태 전환
- 반응형 디자인 지원
- TSX를 통한 타입 안전성 확보
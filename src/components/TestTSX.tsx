import { defineComponent } from 'vue'

// TSX 지원 테스트를 위한 간단한 컴포넌트
export default defineComponent({
  name: 'TestTSX',
  setup() {
    const message = '블랙잭 게임 프로젝트 구조가 성공적으로 설정되었습니다!'
    
    return () => (
      <div class="test-tsx">
        <h2>TSX 컴포넌트 테스트</h2>
        <p>{message}</p>
        <div class="structure-info">
          <h3>생성된 디렉토리 구조:</h3>
          <ul>
            <li>src/components/ - TSX 컴포넌트</li>
            <li>src/models/ - 데이터 모델</li>
            <li>src/services/ - 비즈니스 로직</li>
            <li>src/stores/ - Pinia 스토어</li>
            <li>src/types/ - TypeScript 타입</li>
            <li>src/composables/ - Vue 컴포저블</li>
          </ul>
        </div>
      </div>
    )
  }
})
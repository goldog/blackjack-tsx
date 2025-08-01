import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import Controls from '../Controls';

describe('Controls 컴포넌트', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  describe('기본 렌더링', () => {
    it('컨트롤 컨테이너가 렌더링되어야 한다', () => {
      const wrapper = mount(Controls);
      
      expect(wrapper.find('.controls').exists()).toBe(true);
      expect(wrapper.find('.controls__actions').exists()).toBe(true);
      expect(wrapper.find('.controls__info').exists()).toBe(true);
    });

    it('게임 정보가 표시되어야 한다', () => {
      const wrapper = mount(Controls);
      
      expect(wrapper.find('.deck-info').exists()).toBe(true);
      expect(wrapper.find('.game-status').exists()).toBe(true);
      expect(wrapper.text()).toContain('52');
    });
  });

  describe('대기 상태', () => {
    it('대기 상태에서 새 게임 버튼이 표시되어야 한다', () => {
      const wrapper = mount(Controls);
      
      expect(wrapper.find('.btn--new-game').exists()).toBe(true);
      expect(wrapper.text()).toContain('새 게임');
      expect(wrapper.text()).toContain('게임을 시작하세요');
    });

    it('대기 상태에서 플레이어 액션 버튼이 표시되지 않아야 한다', () => {
      const wrapper = mount(Controls);
      
      expect(wrapper.find('.btn--hit').exists()).toBe(false);
      expect(wrapper.find('.btn--stand').exists()).toBe(false);
    });
  });

  describe('덱 정보 표시', () => {
    it('덱 카드 수가 올바르게 표시되어야 한다', () => {
      const wrapper = mount(Controls);
      
      expect(wrapper.find('.deck-count').text()).toBe('52');
      expect(wrapper.text()).toContain('/52');
    });

    it('덱 상태가 정상일 때 적절한 메시지가 표시되어야 한다', () => {
      const wrapper = mount(Controls);
      
      expect(wrapper.text()).toContain('정상');
      expect(wrapper.find('.text-green-600').exists()).toBe(true);
    });
  });

  describe('진행률 바', () => {
    it('진행률 바가 렌더링되어야 한다', () => {
      const wrapper = mount(Controls);
      
      expect(wrapper.find('.progress-bar').exists()).toBe(true);
      expect(wrapper.find('.progress-bar__fill').exists()).toBe(true);
    });

    it('진행률 바의 너비가 덱 상태에 따라 설정되어야 한다', () => {
      const wrapper = mount(Controls);
      
      const progressFill = wrapper.find('.progress-bar__fill');
      expect(progressFill.attributes('style')).toContain('width: 100%');
    });
  });

  describe('버튼 구조', () => {
    it('새 게임 버튼에 아이콘과 텍스트가 있어야 한다', () => {
      const wrapper = mount(Controls);
      
      const newGameButton = wrapper.find('.btn--new-game');
      expect(newGameButton.exists()).toBe(true);
      expect(newGameButton.find('.btn__icon').exists()).toBe(true);
      expect(newGameButton.find('.btn__text').exists()).toBe(true);
    });

    it('버튼에 적절한 title 속성이 있어야 한다', () => {
      const wrapper = mount(Controls);
      
      const newGameButton = wrapper.find('.btn--new-game');
      expect(newGameButton.attributes('title')).toContain('새로운 게임을 시작합니다');
    });
  });

  describe('게임 상태 메시지', () => {
    it('대기 상태에서 적절한 메시지가 표시되어야 한다', () => {
      const wrapper = mount(Controls);
      
      expect(wrapper.text()).toContain('게임을 시작하세요');
    });
  });

  describe('스타일링', () => {
    it('컨트롤 컨테이너에 적절한 클래스가 적용되어야 한다', () => {
      const wrapper = mount(Controls);
      
      expect(wrapper.find('.controls').exists()).toBe(true);
      expect(wrapper.find('.controls__actions').exists()).toBe(true);
      expect(wrapper.find('.controls__info').exists()).toBe(true);
    });

    it('정보 항목들이 올바른 구조를 가져야 한다', () => {
      const wrapper = mount(Controls);
      
      expect(wrapper.find('.info-item').exists()).toBe(true);
      expect(wrapper.find('.info-item__label').exists()).toBe(true);
      expect(wrapper.find('.info-item__value').exists()).toBe(true);
    });
  });
});
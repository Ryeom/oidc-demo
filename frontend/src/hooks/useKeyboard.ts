import { useEffect } from 'react';

export function useKeyboard(
  onNext: () => void,
  onPrev: () => void,
  onReset?: () => void,
  onStartMicrosoft?: () => void,
  isModalOpen?: boolean
) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // 모달이 열려있으면 모든 단축키 무시 (Esc는 StepDetailModal에서 처리)
      if (isModalOpen) {
        return;
      }

      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        onNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      } else if (e.key === '\\' && onReset) {
        e.preventDefault();
        onReset();
      } else if (e.key === 'Enter' && onStartMicrosoft) {
        e.preventDefault();
        onStartMicrosoft();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onNext, onPrev, onReset, onStartMicrosoft, isModalOpen]);
}

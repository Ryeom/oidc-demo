import { motion } from 'framer-motion';
import type { StageNumber, StageStatus, ProviderInfo } from '../../types';

const STAGE_TITLES: Record<StageNumber, string> = {
  0: 'OIDC 인증 시작 준비',
  1: '인증 및 인가 요청',
  2: '인가 코드 전달',
  3: '토큰 발급',
  4: '신원 검증 및 세션 생성',
};

const STAGE_DESCRIPTIONS: Record<StageNumber, string> = {
  0: '시작하려면 인증 제공자를 선택하세요',
  1: '사용자로부터 "내 정보를 이 앱에 제공해도 좋다"는 동의를 받습니다',
  2: '일회용 교환권(인가 코드)을 받아 CSRF 검증을 수행합니다',
  3: '인가 코드를 실제 토큰(Access Token, ID Token)으로 교환합니다',
  4: 'ID Token을 검증하고 서비스 세션을 생성합니다',
};

interface ControlBarProps {
  viewingStage: StageNumber;
  currentStage: StageNumber;
  currentStatus: StageStatus;
  providers: ProviderInfo[];
  onPrev: () => void;
  onNext: () => void;
  onReset: () => void;
  canPrev: boolean;
  canNext: boolean;
  onStartLogin: (provider: string) => void;
}

export function ControlBar({
  viewingStage,
  currentStage,
  currentStatus,
  providers,
  onPrev,
  onNext,
  onReset,
  canPrev,
  canNext,
  onStartLogin,
}: ControlBarProps) {
  const isIdle = currentStage === 0;
  const isHold = currentStatus === 'hold' && viewingStage === currentStage;

  return (
    <div className="border-b border-gray-200 bg-white shadow-sm px-6 py-4">
      {/* Stage info only */}
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-gray-500">
            단계 {viewingStage}/4
          </span>
          <span className="text-sm font-semibold text-gray-900">
            {STAGE_TITLES[viewingStage]}
          </span>
          {isHold && (
            <motion.span
              className="text-xs bg-amber-100 text-amber-700 border border-amber-300 px-2 py-0.5 rounded-full"
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              대기 중
            </motion.span>
          )}
        </div>
        <p className="text-xs text-gray-600">
          {STAGE_DESCRIPTIONS[viewingStage]}
        </p>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Lifeline } from './Lifeline';
import { Arrow } from './Arrow';
import { HoldIndicator } from './HoldIndicator';
import { StepDetailModal } from './StepDetailModal';
import { PARTICIPANTS } from '../../constants/flowSteps';
import { getArrowTooltipData } from '../../utils/flowDataHelpers';
import type { StageNumber, StageStatus, ArrowVisualState, StageData, FlowStep } from '../../types';

const PARTICIPANT_X = { browser: 200, backend: 500, idp: 800 };
const ARROW_START_Y = 100;
const ARROW_SPACING = 70;
const SVG_WIDTH = 1000;

function getArrowState(
  stepStage: StageNumber,
  viewingStage: StageNumber,
  currentStage: StageNumber,
  currentStatus: StageStatus,
  holdAfter?: boolean,
): ArrowVisualState {
  if (stepStage < viewingStage) return 'past';
  if (stepStage > viewingStage) return 'future';
  // stepStage === viewingStage
  if (holdAfter && currentStatus === 'hold' && viewingStage === currentStage) {
    return 'hold';
  }
  return 'current';
}

interface SequenceDiagramProps {
  flowSteps: FlowStep[];
  viewingStage: StageNumber;
  currentStage: StageNumber;
  currentStatus: StageStatus;
  stageHistory: Map<StageNumber, StageData>;
  onStageClick?: (stage: StageNumber) => void;
  onModalStateChange?: (isOpen: boolean) => void;
}

export function SequenceDiagram({
  flowSteps,
  viewingStage,
  currentStage,
  currentStatus,
  stageHistory,
  onModalStateChange,
}: SequenceDiagramProps) {
  const [selectedStep, setSelectedStep] = useState<{
    step: FlowStep;
    data: any;
  } | null>(null);

  // 모달 상태 변경 시 부모에게 알림
  const handleModalOpen = (step: FlowStep, data: any) => {
    setSelectedStep({ step, data });
    onModalStateChange?.(true);
  };

  const handleModalClose = () => {
    setSelectedStep(null);
    onModalStateChange?.(false);
  };

  const svgHeight = ARROW_START_Y + flowSteps.length * ARROW_SPACING + 40;

  // Find where hold indicators should appear
  const holdPositions: { x: number; y: number }[] = [];
  flowSteps.forEach((step, i) => {
    if (
      step.holdAfter &&
      step.stage === viewingStage &&
      viewingStage === currentStage &&
      currentStatus === 'hold'
    ) {
      const y = ARROW_START_Y + i * ARROW_SPACING + 32;
      const x = PARTICIPANT_X[step.to];
      holdPositions.push({ x, y });
    }
  });

  return (
    <div className="h-full overflow-auto flex items-start justify-center p-4 relative">
      <svg
        width={SVG_WIDTH}
        height={svgHeight}
        viewBox={`0 0 ${SVG_WIDTH} ${svgHeight}`}
        className="select-none"
      >
        {/* Lifelines */}
        {PARTICIPANTS.map((p) => (
          <Lifeline
            key={p.id}
            x={PARTICIPANT_X[p.id]}
            label={p.label}
            height={svgHeight - 10}
          />
        ))}

        {/* Stage separator lines */}
        {[3, 5, 7].map((idx) => {
          const y = ARROW_START_Y + (idx - 0.5) * ARROW_SPACING;
          return (
            <line
              key={`sep-${idx}`}
              x1={30}
              x2={SVG_WIDTH - 30}
              y1={y}
              y2={y}
              stroke="#E5E7EB"
              strokeWidth={1}
              strokeDasharray="2 6"
            />
          );
        })}

        {/* Arrows */}
        {flowSteps.map((step, i) => {
          const y = ARROW_START_Y + i * ARROW_SPACING;
          const state = getArrowState(
            step.stage,
            viewingStage,
            currentStage,
            currentStatus,
            step.holdAfter,
          );
          const tooltipData = getArrowTooltipData(step.id, step.stage, stageHistory);

          // 같은 stage 내에서의 인덱스 계산
          const stepsInSameStage = flowSteps.filter(s => s.stage === step.stage);
          const stepIndexInStage = stepsInSameStage.findIndex(s => s.id === step.id);

          return (
            <Arrow
              key={step.id}
              from={step.from}
              to={step.to}
              y={y}
              label={step.label}
              sublabel={step.sublabel}
              url={step.url}
              state={state}
              stepIndexInStage={stepIndexInStage}
              onClick={() => {
                // 클릭 시 모달 열기 (stage 이동 대신)
                // 3-2번(idp-response)은 모달 표시 안 함
                if (step.id === 'idp-response') {
                  return;
                }
                if (state === 'past' || state === 'current' || state === 'hold') {
                  handleModalOpen(step, tooltipData);
                }
              }}
              onHover={() => {
                // 호버 이벤트는 더 이상 사용하지 않음 (모달로 대체)
              }}
            />
          );
        })}

        {/* Hold indicators */}
        {holdPositions.map((pos, i) => (
          <HoldIndicator key={`hold-${i}`} x={pos.x} y={pos.y} />
        ))}
      </svg>

      {/* Step Detail Modal */}
      {selectedStep && (
        <StepDetailModal
          isOpen={!!selectedStep}
          onClose={handleModalClose}
          step={{
            ...selectedStep.step,
            from: selectedStep.step.from,
            to: selectedStep.step.to
          }}
          data={selectedStep.data}
        />
      )}
    </div>
  );
}

import { useState } from 'react';
import { Lifeline } from './Lifeline';
import { Arrow } from './Arrow';
import { HoldIndicator } from './HoldIndicator';
import { Tooltip } from './Tooltip';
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
  onStageClick: (stage: StageNumber) => void;
}

export function SequenceDiagram({
  flowSteps,
  viewingStage,
  currentStage,
  currentStatus,
  stageHistory,
  onStageClick,
}: SequenceDiagramProps) {
  const [tooltip, setTooltip] = useState<{
    visible: boolean;
    x: number;
    y: number;
    data: any;
  }>({ visible: false, x: 0, y: 0, data: null });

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
                if (step.stage <= currentStage) {
                  onStageClick(step.stage);
                }
              }}
              onHover={(hovering, event) => {
                // externalLink가 있는 경우 툴팁 표시하지 않음 (Discovery/JWKS 문서 등)
                if (hovering && tooltipData && event && !step.externalLink) {
                  const rect = (event.currentTarget as SVGElement).getBoundingClientRect();
                  const x = rect.left + rect.width / 2;
                  const y = rect.top;
                  setTooltip({
                    visible: true,
                    x,
                    y,
                    data: tooltipData,
                  });
                } else {
                  setTooltip(prev => ({ ...prev, visible: false }));
                }
              }}
            />
          );
        })}

        {/* Hold indicators */}
        {holdPositions.map((pos, i) => (
          <HoldIndicator key={`hold-${i}`} x={pos.x} y={pos.y} />
        ))}
      </svg>

      {/* Tooltip */}
      <Tooltip x={tooltip.x} y={tooltip.y} visible={tooltip.visible}>
        {tooltip.data && (
          <div className="space-y-3">
            {tooltip.data.request && (
              <div>
                <div className="text-xs font-semibold text-gray-900 mb-1">Request:</div>
                <div className="text-xs space-y-1">
                  {tooltip.data.request.method && (
                    <div><span className="text-gray-600">Method:</span> {tooltip.data.request.method}</div>
                  )}
                  {tooltip.data.request.url && (
                    <div><span className="text-gray-600">URL:</span> {tooltip.data.request.url}</div>
                  )}
                  {tooltip.data.request.params && (
                    <div>
                      <span className="text-gray-600">Params:</span>
                      <pre className="mt-1 text-xs bg-gray-50 p-1 rounded overflow-x-auto max-w-md">
                        {JSON.stringify(tooltip.data.request.params, null, 2)}
                      </pre>
                    </div>
                  )}
                  {tooltip.data.request.body && (
                    <div>
                      <span className="text-gray-600">Body:</span>
                      <pre className="mt-1 text-xs bg-gray-50 p-1 rounded overflow-x-auto max-w-md">
                        {JSON.stringify(tooltip.data.request.body, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            )}
            {tooltip.data.response && (
              <div>
                <div className="text-xs font-semibold text-gray-900 mb-1">Response:</div>
                <div className="text-xs space-y-1">
                  {tooltip.data.response.status && (
                    <div><span className="text-gray-600">Status:</span> {tooltip.data.response.status}</div>
                  )}
                  {tooltip.data.response.body && (
                    <div>
                      <span className="text-gray-600">Body:</span>
                      <pre className="mt-1 text-xs bg-gray-50 p-1 rounded overflow-x-auto max-w-md">
                        {JSON.stringify(tooltip.data.response.body, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </Tooltip>
    </div>
  );
}

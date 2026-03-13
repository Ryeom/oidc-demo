import { motion } from 'framer-motion';
import type { ArrowVisualState, Participant } from '../../types';

const PARTICIPANT_X: Record<Participant, number> = {
  browser: 200,
  backend: 500,
  idp: 800,
};

interface ArrowProps {
  from: Participant;
  to: Participant;
  y: number;
  label: string;
  sublabel?: string;
  url?: string;
  state: ArrowVisualState;
  stepIndexInStage: number; // 같은 stage 내에서의 순서 (0부터 시작)
  onClick?: () => void;
  onHover?: (hovering: boolean, event?: React.MouseEvent) => void;
  tooltipData?: { request?: any; response?: any };
}

const STATE_COLORS: Record<ArrowVisualState, string> = {
  future: '#9CA3AF',
  past: '#6B7280',
  current: '#2563EB',
  hold: '#F59E0B',
};

const STATE_OPACITY: Record<ArrowVisualState, number> = {
  future: 0.3,
  past: 0.6,
  current: 1,
  hold: 1,
};

export function Arrow({ from, to, y, label, sublabel, url, state, stepIndexInStage, onClick, onHover }: ArrowProps) {
  const x1 = PARTICIPANT_X[from];
  const x2 = PARTICIPANT_X[to];
  const isClickable = state === 'past' || state === 'current' || state === 'hold';
  const isHoverable = isClickable;
  const direction = x2 > x1 ? 1 : -1;
  const arrowHeadX = x2 - direction * 8;
  const midX = (x1 + x2) / 2;
  const color = STATE_COLORS[state];

  // 순차적 애니메이션을 위한 딜레이 계산
  const animationDelay = stepIndexInStage * 1.0; // 각 화살표마다 1.0초 딜레이

  const handleMouseEnter = (e: React.MouseEvent) => {
    if (isHoverable && onHover) {
      onHover(true, e);
    }
  };

  const handleMouseLeave = () => {
    if (onHover) {
      onHover(false);
    }
  };

  return (
    <motion.g
      animate={{ opacity: STATE_OPACITY[state] }}
      transition={{ duration: 0.4, delay: state === 'current' ? animationDelay : 0 }}
      onClick={isClickable ? onClick : undefined}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ cursor: isClickable ? 'pointer' : 'default' }}
    >
      {/* Arrow line */}
      <motion.line
        x1={x1}
        y1={y}
        x2={arrowHeadX}
        y2={y}
        stroke={color}
        strokeWidth={2}
        strokeDasharray={state === 'future' ? '6 4' : '0'}
        initial={state === 'current' ? { pathLength: 0 } : undefined}
        animate={state === 'current' ? { pathLength: 1 } : undefined}
        transition={{ duration: 0.6, ease: 'easeOut', delay: state === 'current' ? animationDelay : 0 }}
      />

      {/* Arrow head */}
      <polygon
        points={`${x2},${y} ${x2 - direction * 10},${y - 5} ${x2 - direction * 10},${y + 5}`}
        fill={color}
      />

      {/* Glow effect for current/hold */}
      {(state === 'current' || state === 'hold') && (
        <>
          <motion.line
            x1={x1}
            y1={y}
            x2={arrowHeadX}
            y2={y}
            stroke={color}
            strokeWidth={6}
            strokeOpacity={0.3}
            filter="blur(4px)"
            animate={
              state === 'hold'
                ? { strokeOpacity: [0.2, 0.5, 0.2] }
                : { strokeOpacity: [0.1, 0.4, 0.1] }
            }
            transition={
              state === 'hold'
                ? { duration: 1.5, repeat: Infinity }
                : { duration: 2, repeat: Infinity }
            }
          />
          {/* 진행 중 표시 점 */}
          {state === 'current' && (
            <motion.circle
              r={4}
              fill={color}
              filter="blur(1px)"
              animate={{
                cx: [x1, x2],
                cy: [y, y],
              }}
              transition={{
                duration: 0.8,
                ease: 'easeOut',
                delay: animationDelay, // 순차적 애니메이션 딜레이 적용
              }}
            />
          )}
        </>
      )}

      {/* Label */}
      <text
        x={midX}
        y={y - 14}
        textAnchor="middle"
        fill={color}
        fontSize={14}
        fontWeight={state === 'current' || state === 'hold' ? 600 : 400}
        fontFamily="ui-monospace, monospace"
      >
        {label}
      </text>

      {/* Sublabel */}
      {sublabel && (
        <text
          x={midX}
          y={y + 20}
          textAnchor="middle"
          fill={color}
          fontSize={11}
          opacity={0.7}
          fontFamily="ui-monospace, monospace"
        >
          {sublabel}
        </text>
      )}

      {/* URL display on the right side */}
      {url && (
        <>
          {url.startsWith('http') ? (
            // Clickable link for actual URLs using foreignObject
            <foreignObject
              x={Math.max(x1, x2) + 20}
              y={y - 8}
              width={200}
              height={24}
            >
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: '11px',
                  color: '#2563EB',
                  fontFamily: 'ui-monospace, monospace',
                  textDecoration: 'none',
                  display: 'inline-block',
                  padding: '2px 4px',
                  backgroundColor: '#EFF6FF',
                  borderRadius: '3px',
                  border: '1px solid #DBEAFE'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.textDecoration = 'underline';
                  e.currentTarget.style.backgroundColor = '#DBEAFE';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.textDecoration = 'none';
                  e.currentTarget.style.backgroundColor = '#EFF6FF';
                }}
              >
                {url.includes('/.well-known/openid-configuration') ? '🔗 Discovery 문서' : '🔗 JWKS 공개키'}
              </a>
            </foreignObject>
          ) : (
            // Non-clickable text for descriptions
            <text
              x={Math.max(x1, x2) + 20}
              y={y + 4}
              textAnchor="start"
              fill="#6B7280"
              fontSize={10}
              opacity={0.8}
              fontFamily="ui-monospace, monospace"
              style={{ userSelect: 'text' }}
            >
              {url}
            </text>
          )}
        </>
      )}
    </motion.g>
  );
}

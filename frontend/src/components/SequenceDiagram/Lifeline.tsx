interface LifelineProps {
  x: number;
  label: string;
  height: number;
}

export function Lifeline({ x, label, height }: LifelineProps) {
  return (
    <g>
      {/* Header box */}
      <rect
        x={x - 80}
        y={10}
        width={160}
        height={40}
        rx={8}
        fill="#F3F4F6"
        stroke="#D1D5DB"
        strokeWidth={1}
      />
      <text
        x={x}
        y={34}
        textAnchor="middle"
        fill="#374151"
        fontSize={13}
        fontWeight={600}
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        {label}
      </text>

      {/* Vertical dashed line */}
      <line
        x1={x}
        y1={54}
        x2={x}
        y2={height}
        stroke="#D1D5DB"
        strokeWidth={1}
        strokeDasharray="4 4"
      />
    </g>
  );
}

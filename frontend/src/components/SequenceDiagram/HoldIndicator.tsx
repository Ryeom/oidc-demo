import { motion } from 'framer-motion';

interface HoldIndicatorProps {
  x: number;
  y: number;
}

export function HoldIndicator({ x, y }: HoldIndicatorProps) {
  return (
    <motion.g
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <motion.rect
        x={x - 50}
        y={y - 10}
        width={100}
        height={20}
        rx={10}
        fill="#78350F"
        fillOpacity={0.4}
        stroke="#F59E0B"
        strokeWidth={1}
        animate={{
          strokeOpacity: [0.4, 1, 0.4],
          fillOpacity: [0.2, 0.4, 0.2],
        }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
      <motion.text
        x={x}
        y={y + 4}
        textAnchor="middle"
        fill="#FCD34D"
        fontSize={10}
        fontWeight={600}
        fontFamily="ui-monospace, monospace"
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        HOLD
      </motion.text>
    </motion.g>
  );
}

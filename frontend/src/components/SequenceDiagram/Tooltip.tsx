import { motion, AnimatePresence } from 'framer-motion';
import type { ReactNode } from 'react';

interface TooltipProps {
  x: number;
  y: number;
  visible: boolean;
  children: ReactNode;
}

export function Tooltip({ x, y, visible, children }: TooltipProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 5 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 5 }}
          transition={{ duration: 0.15 }}
          className="fixed z-[9999] pointer-events-none"
          style={{
            left: `${x}px`,
            top: `${y}px`,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <div className="bg-white rounded-lg shadow-xl border border-gray-200 p-3 mb-2 max-w-lg">
            <div className="text-xs font-mono text-gray-700 max-h-96 overflow-auto">
              {children}
            </div>
          </div>
          {/* Arrow pointing down */}
          <div className="absolute left-1/2 transform -translate-x-1/2 -bottom-2">
            <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-white" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
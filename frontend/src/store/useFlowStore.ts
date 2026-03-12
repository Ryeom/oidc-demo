import { create } from 'zustand';
import type { StageNumber, StageStatus, StageData, WSMessage, ProviderInfo } from '../types';

interface FlowState {
  connected: boolean;
  providers: ProviderInfo[];
  currentStage: StageNumber;
  currentStatus: StageStatus;
  viewingStage: StageNumber;
  stageHistory: Map<StageNumber, StageData>;

  setConnected: (connected: boolean) => void;
  setProviders: (providers: ProviderInfo[]) => void;
  handleStageUpdate: (msg: WSMessage) => void;
  viewStage: (stage: StageNumber) => void;
  canGoNext: () => boolean;
  canGoPrev: () => boolean;
  reset: () => void;
}

export const useFlowStore = create<FlowState>((set, get) => ({
  connected: false,
  providers: [],
  currentStage: 0,
  currentStatus: 'ready',
  viewingStage: 0,
  stageHistory: new Map(),

  setConnected: (connected) => set({ connected }),
  setProviders: (providers) => set({ providers }),

  handleStageUpdate: (msg) => {
    const stageData: StageData = {
      stage: msg.stage,
      status: msg.status,
      description: msg.description ?? '',
      data: msg.data ?? null,
    };

    set((state) => {
      const newHistory = new Map(state.stageHistory);
      newHistory.set(msg.stage, stageData);
      return {
        currentStage: msg.stage,
        currentStatus: msg.status,
        viewingStage: msg.stage,
        stageHistory: newHistory,
      };
    });
  },

  viewStage: (stage) => {
    const { currentStage, stageHistory } = get();
    if (stage <= currentStage && (stageHistory.has(stage) || stage === 0)) {
      set({ viewingStage: stage });
    }
  },

  canGoNext: () => {
    const { viewingStage, currentStage, currentStatus } = get();
    if (viewingStage < currentStage) return true;
    if (viewingStage === currentStage && currentStatus === 'hold') return true;
    return false;
  },

  canGoPrev: () => {
    const { viewingStage } = get();
    return viewingStage > 1;
  },

  reset: () =>
    set({
      currentStage: 0,
      currentStatus: 'ready',
      viewingStage: 0,
      stageHistory: new Map(),
    }),
}));

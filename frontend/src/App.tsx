import { useCallback } from 'react';
import { useFlowStore } from './store/useFlowStore';
import { useWebSocket } from './hooks/useWebSocket';
import { useKeyboard } from './hooks/useKeyboard';
import { SequenceDiagram } from './components/SequenceDiagram/SequenceDiagram';
import { DataInspector } from './components/DataInspector/DataInspector';
import { ControlBar } from './components/ControlBar/ControlBar';
import type { StageNumber } from './types';

function App() {
  const { startLogin, sendNext, sendReset } = useWebSocket();
  const {
    connected,
    providers,
    currentStage,
    currentStatus,
    viewingStage,
    stageHistory,
    viewStage,
    canGoNext,
    canGoPrev,
  } = useFlowStore();

  const handleNext = useCallback(() => {
    if (viewingStage < currentStage) {
      viewStage((viewingStage + 1) as StageNumber);
    } else if (currentStatus === 'hold') {
      sendNext();
    }
  }, [viewingStage, currentStage, currentStatus, viewStage, sendNext]);

  const handlePrev = useCallback(() => {
    if (viewingStage > 1) {
      viewStage((viewingStage - 1) as StageNumber);
    }
  }, [viewingStage, viewStage]);

  const handleStartLogin = useCallback(
    (provider: string) => {
      startLogin(provider);
    },
    [startLogin],
  );

  useKeyboard(handleNext, handlePrev);

  return (
    <div className="h-screen flex flex-col bg-gray-50 text-gray-800">
      {/* Header */}
      <header className="border-b border-gray-200 px-6 py-3 flex items-center justify-between bg-white/90 backdrop-blur">
        <h1 className="text-lg font-bold tracking-tight text-gray-900">
          OIDC 인증 흐름 시각화
        </h1>
        <div className="flex items-center gap-6">
          {/* Control buttons */}
          <div className="flex items-center gap-3">
            {currentStage === 0 ? (
              // Provider selection buttons
              providers.map((p) => (
                <button
                  key={p.name}
                  onClick={() => handleStartLogin(p.name)}
                  className="px-3 py-1.5 text-sm rounded-md bg-blue-500 text-white hover:bg-blue-600 transition-colors capitalize"
                >
                  {p.name}로 시작
                </button>
              ))
            ) : (
              // Navigation buttons
              <>
                <button
                  onClick={sendReset}
                  className="px-3 py-1.5 text-sm rounded-md border border-gray-300 bg-white hover:bg-gray-50 transition-colors"
                >
                  처음부터
                </button>
                <button
                  onClick={handlePrev}
                  disabled={!canGoPrev()}
                  className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                    canGoPrev()
                      ? 'bg-white border border-gray-300 hover:bg-gray-50'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  ← 이전
                </button>
                <button
                  onClick={handleNext}
                  disabled={!canGoNext()}
                  className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                    canGoNext()
                      ? 'bg-blue-500 text-white hover:bg-blue-600'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  다음 →
                </button>
              </>
            )}
          </div>

          {/* Connection status */}
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`}
            />
            <span className="text-xs text-gray-600">
              {connected ? '연결됨' : '연결 끊김'}
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left: Sequence Diagram - 60% width */}
        <div className="w-3/5 border-r border-gray-200 bg-white">
          <SequenceDiagram
            viewingStage={viewingStage}
            currentStage={currentStage}
            currentStatus={currentStatus}
            stageHistory={stageHistory}
            onStageClick={(stage) => viewStage(stage)}
          />
        </div>

        {/* Right: Data Inspector with Control Bar - 40% width */}
        <div className="w-2/5 bg-gray-50 flex flex-col">
          {/* Control Bar at top */}
          <ControlBar
            viewingStage={viewingStage}
            currentStage={currentStage}
            currentStatus={currentStatus}
            providers={providers}
            onPrev={handlePrev}
            onNext={handleNext}
            onReset={sendReset}
            canPrev={canGoPrev()}
            canNext={canGoNext()}
            onStartLogin={handleStartLogin}
          />

          {/* Data Inspector */}
          <div className="flex-1 overflow-auto">
            <DataInspector
              viewingStage={viewingStage}
              stageHistory={stageHistory}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;

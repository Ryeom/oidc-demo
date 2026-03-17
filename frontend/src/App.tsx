import { useCallback, useMemo, useState, useEffect } from 'react';
import { useFlowStore } from './store/useFlowStore';
import { useWebSocket } from './hooks/useWebSocket';
import { useKeyboard } from './hooks/useKeyboard';
import { SequenceDiagram } from './components/SequenceDiagram/SequenceDiagram';
import { DataInspector } from './components/DataInspector/DataInspector';
import { ControlBar } from './components/ControlBar/ControlBar';
import { SettingsModal } from './components/SettingsModal/SettingsModal';
import { Tabs } from './components/Tabs/Tabs';
import { ConceptsTab } from './components/ConceptsTab/ConceptsTab';
import { SetupTab } from './components/SetupTab/SetupTab';
import { StandardsTab } from './components/StandardsTab/StandardsTab';
import { FLOW_STEPS } from './constants/flowSteps';
import {
  fetchFlowList,
  fetchFlowConfig,
  loadFlowFromConfig,
  createFlowVariables,
  type FlowConfig,
  type FlowInfo
} from './utils/flowLoader';
import {
  fetchProviders,
  getProviderById,
  type ProviderConfig
} from './utils/providerLoader';
import type { StageNumber, FlowStep } from './types';

function App() {
  const { startLogin, sendNext, sendReset } = useWebSocket();
  const {
    connected,
    providers,
    currentProvider,
    currentStage,
    currentStatus,
    viewingStage,
    stageHistory,
    viewStage,
    canGoNext,
    canGoPrev,
    setCurrentProvider,
  } = useFlowStore();

  const [flowList, setFlowList] = useState<FlowInfo[]>([]);
  const [selectedFlowId, setSelectedFlowId] = useState<string>('oidc-standard');
  const [flowConfig, setFlowConfig] = useState<FlowConfig | null>(null);
  const [providerConfigs, setProviderConfigs] = useState<ProviderConfig[]>([]);

  // 플로우 목록 로드
  useEffect(() => {
    fetchFlowList()
      .then(flows => setFlowList(flows))
      .catch(err => console.error('Failed to load flow list:', err));
  }, []);

  // Provider 설정 JSON 로드
  useEffect(() => {
    fetchProviders()
      .then(configs => {
        setProviderConfigs(configs);
        console.log('Loaded provider configs from JSON:', configs);
      })
      .catch(err => console.error('Failed to load provider configs:', err));
  }, []);

  // 선택된 플로우 설정 로드
  useEffect(() => {
    if (!selectedFlowId) return;

    fetchFlowConfig(selectedFlowId)
      .then(config => setFlowConfig(config))
      .catch(err => {
        console.error('Failed to load flow config:', err);
        // Fallback to hardcoded flow
      });
  }, [selectedFlowId]);

  // JSON 기반으로 동적 FlowSteps 생성
  const flowSteps: FlowStep[] = useMemo(() => {
    if (!flowConfig) {
      return FLOW_STEPS; // Fallback
    }

    if (!currentProvider) {
      return FLOW_STEPS; // 기본값
    }

    // JSON 설정에서 provider 찾기 (우선순위)
    let providerConfig = getProviderById(providerConfigs, currentProvider);

    // JSON에 없으면 백엔드에서 받은 provider 사용
    if (!providerConfig) {
      const backendProvider = providers.find(p => p.name === currentProvider);
      if (backendProvider) {
        // 백엔드 provider를 ProviderConfig 형태로 변환
        providerConfig = {
          id: backendProvider.name,
          name: backendProvider.name,
          displayName: backendProvider.name,
          description: '',
          issuer: backendProvider.issuer || '',
          authorizationEndpoint: '',
          tokenEndpoint: '',
          discoveryEndpoint: null,
          jwksEndpoint: null,
          scopes: []
        };
      }
    }

    if (!providerConfig) {
      return FLOW_STEPS;
    }

    const variables = createFlowVariables(providerConfig.name, providerConfig.issuer);
    return loadFlowFromConfig(flowConfig, variables);
  }, [flowConfig, currentProvider, providers, providerConfigs]);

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
      setCurrentProvider(provider);
      startLogin(provider);
    },
    [startLogin, setCurrentProvider],
  );

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('flow'); // 'concepts', 'setup', 'flow'
  const [isStepModalOpen, setIsStepModalOpen] = useState(false);

  const handleProviderChange = useCallback((provider: string) => {
    setCurrentProvider(provider);
    setIsSettingsOpen(false);
  }, [setCurrentProvider]);

  const handleStartMicrosoft = useCallback(() => {
    handleStartLogin('microsoft');
  }, [handleStartLogin]);

  useKeyboard(handleNext, handlePrev, sendReset, handleStartMicrosoft, isStepModalOpen);

  const tabs = [
    { id: 'concepts', label: '개념', icon: <span>📚</span> },
    { id: 'standards', label: 'OIDC 표준', icon: <span>📋</span> },
    { id: 'setup', label: '설정 가이드', icon: <span>⚙️</span> },
    { id: 'flow', label: '흐름 실행', icon: <span>▶️</span> },
  ];

  return (
    <div className="h-screen flex flex-col bg-gray-50 text-gray-800">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/90 backdrop-blur">
        <div className="px-6 py-3 flex items-center justify-between">
          {/* Left: Title */}
          <h1 className="text-lg font-bold tracking-tight text-gray-900">
            OIDC 인증 흐름 시각화
          </h1>

          {/* Center: Tabs */}
          <div className="absolute left-1/2 -translate-x-1/2">
            <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    px-4 py-2 rounded-md font-medium text-sm transition-all flex items-center gap-2
                    ${
                      activeTab === tab.id
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }
                  `}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Controls */}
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
                    {currentStage === 4 && viewingStage === 4 ? '끝' : '다음 →'}
                  </button>
                </>
              )}
            </div>

            {/* Connection status & Settings */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs text-gray-600">
                <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span>{connected ? '연결됨' : '연결 끊김'}</span>
              </div>
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                title="설정"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-hidden">
        {activeTab === 'concepts' && <ConceptsTab />}

        {activeTab === 'standards' && <StandardsTab />}

        {activeTab === 'setup' && <SetupTab />}

        {activeTab === 'flow' && (
          <div className="h-full flex">
            {/* Left: Sequence Diagram - 60% width */}
            <div className="w-3/5 border-r border-gray-200 bg-white">
              <SequenceDiagram
                flowSteps={flowSteps}
                viewingStage={viewingStage}
                currentStage={currentStage}
                currentStatus={currentStatus}
                stageHistory={stageHistory}
                onStageClick={(stage) => viewStage(stage)}
                onModalStateChange={setIsStepModalOpen}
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
          </div>
        )}
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        providers={providers}
        currentProvider={currentProvider}
        onProviderSelect={handleProviderChange}
        flows={flowList}
        currentFlow={selectedFlowId}
        onFlowSelect={setSelectedFlowId}
        providerConfigs={providerConfigs}
      />
    </div>
  );
}

export default App;

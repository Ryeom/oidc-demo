import { Fragment } from 'react';
import type { ProviderInfo } from '../../types';
import type { FlowInfo } from '../../utils/flowLoader';
import type { ProviderConfig } from '../../utils/providerLoader';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  providers: ProviderInfo[];
  currentProvider: string | null;
  onProviderSelect: (provider: string) => void;
  flows: FlowInfo[];
  currentFlow: string | null;
  onFlowSelect: (flowId: string) => void;
  providerConfigs?: ProviderConfig[];
}

export function SettingsModal({
  isOpen,
  onClose,
  providers,
  currentProvider,
  onProviderSelect,
  flows,
  currentFlow,
  onFlowSelect,
  providerConfigs,
}: SettingsModalProps) {
  if (!isOpen) return null;

  return (
    <Fragment>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 z-40"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
        <div
          className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">설정</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="space-y-6">
            {/* Flow Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                플로우 버전 선택
              </label>
              <div className="space-y-2">
                {flows.map((flow) => (
                  <label
                    key={flow.id}
                    className="flex flex-col p-3 border border-gray-200 rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center">
                      <input
                        type="radio"
                        name="flow"
                        value={flow.id}
                        checked={currentFlow === flow.id}
                        onChange={() => onFlowSelect(flow.id)}
                        className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-3 text-sm font-medium text-gray-900">
                        {flow.name}
                      </span>
                    </div>
                    <p className="ml-7 mt-1 text-xs text-gray-500">
                      {flow.description}
                    </p>
                  </label>
                ))}
              </div>
            </div>

            {/* IdP Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Identity Provider (IdP) 선택
              </label>
              <div className="space-y-2">
                {/* JSON 기반 Provider 목록 우선 표시 */}
                {providerConfigs && providerConfigs.length > 0 ? (
                  providerConfigs.map((config) => (
                    <label
                      key={config.id}
                      className="flex items-center p-3 border border-gray-200 rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
                      style={{ borderLeft: `4px solid ${config.color || '#CBD5E0'}` }}
                    >
                      <input
                        type="radio"
                        name="provider"
                        value={config.id}
                        checked={currentProvider === config.id}
                        onChange={() => onProviderSelect(config.id)}
                        className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-3 text-lg">{config.icon}</span>
                      <div className="ml-2 flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {config.displayName}
                        </div>
                        <div className="text-xs text-gray-500">
                          {config.description}
                        </div>
                      </div>
                    </label>
                  ))
                ) : (
                  // Fallback: 백엔드에서 받은 provider 표시
                  providers.map((provider) => (
                    <label
                      key={provider.name}
                      className="flex items-center p-3 border border-gray-200 rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <input
                        type="radio"
                        name="provider"
                        value={provider.name}
                        checked={currentProvider === provider.name}
                        onChange={() => onProviderSelect(provider.name)}
                        className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-3 text-sm font-medium text-gray-900 capitalize">
                        {provider.name}
                      </span>
                    </label>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-500 text-white text-sm rounded-md hover:bg-blue-600 transition-colors"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

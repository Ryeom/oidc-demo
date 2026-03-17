import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Check } from 'lucide-react';
import { useState, useEffect } from 'react';
import { IDTokenVerification } from './IDTokenVerification';
import { PKCEExplanation } from './PKCEExplanation';
import { StateVerification } from './StateVerification';
import { IdPRecognition } from './IdPRecognition';
import { TokenExchange } from './TokenExchange';
import { PKCEVerification } from './PKCEVerification';
import { TokenResponse } from './TokenResponse';
import { DiscoveryDocument } from './DiscoveryDocument';
import { JWKSDocument } from './JWKSDocument';
import { SessionComplete } from './SessionComplete';
import { FECallbackVerification } from './FECallbackVerification';

interface StepDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  step: {
    id: string;
    label: string;
    sublabel?: string;
    from?: string;
    to?: string;
    tooltip?: any;
  };
  data?: {
    request?: {
      method?: string;
      url?: string;
      headers?: Record<string, string>;
      params?: Record<string, any>;
      body?: any;
    };
    response?: {
      status?: number | string;
      headers?: Record<string, string>;
      body?: any;
      externalLink?: string;
    };
  };
}

export function StepDetailModal({ isOpen, onClose, step, data }: StepDetailModalProps) {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  // ESC 키 이벤트 처리
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, onClose]);

  const copyToClipboard = (text: string, section: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const formatJson = (obj: any) => {
    if (!obj) return '';
    return JSON.stringify(obj, null, 2);
  };

  // URL 파라미터 설명 매핑
  const paramDescriptions: Record<string, string> = {
    client_id: '애플리케이션 식별자',
    redirect_uri: '인증 후 돌아올 콜백 URL',
    response_type: '응답 타입 (code, token 등)',
    response_mode: '응답 전달 방식 (query, fragment, form_post)',
    scope: '요청하는 권한 범위',
    state: 'CSRF 방지용 랜덤 토큰',
    nonce: '리플레이 공격 방지용 일회성 값',
    code_challenge: 'PKCE 검증값 (SHA256 해시)',
    code_challenge_method: 'PKCE 해시 방식 (S256)',
    prompt: '사용자 인증 방식 (none, login, consent)',
    max_age: '인증 유효 시간 (초)',
    code: '인증 코드 (일회용)',
    code_verifier: 'PKCE 원본 값',
    grant_type: '인증 타입',
    access_type: '액세스 타입 (offline = refresh token 포함)',
    client_secret: '클라이언트 비밀키',
    refresh_token: '리프레시 토큰',
  };

  // URL과 파라미터를 포맷팅하는 함수
  const formatUrlWithParams = (url: string, params: Record<string, any>) => {
    if (!url || !params) return null;

    const baseUrl = url.split('?')[0];
    const paramEntries = Object.entries(params);

    // 전체 URL 생성 (복사용)
    const fullUrl = baseUrl + '?' + paramEntries.map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&');

    return (
      <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto relative group">
        {/* 복사 버튼 */}
        <button
          onClick={() => copyToClipboard(fullUrl, 'url')}
          className="absolute top-2 right-2 p-1.5 bg-gray-800 hover:bg-gray-700 rounded transition-colors opacity-0 group-hover:opacity-100"
          title="전체 URL 복사"
        >
          {copiedSection === 'url' ? (
            <Check className="w-4 h-4 text-green-400" />
          ) : (
            <Copy className="w-4 h-4 text-gray-400" />
          )}
        </button>

        <div className="font-mono text-sm">
          <div className="text-blue-400 break-all">{baseUrl}?</div>
          <div className="ml-4 space-y-1 mt-1">
            {paramEntries.map(([key, value], index) => {
              const displayValue = typeof value === 'string' && value.length > 40
                ? value.substring(0, 40) + '...'
                : value;

              return (
                <div key={key} className="flex items-start gap-2">
                  <span className="text-gray-400 whitespace-nowrap">
                    {index === 0 ? '' : '&'}
                    <span className="text-green-400">{key}</span>=
                  </span>
                  <span className="text-yellow-300 break-all" title={value}>{displayValue}</span>
                  {paramDescriptions[key] && (
                    <span className="text-gray-500 text-xs ml-auto pl-4 italic whitespace-nowrap">
                      # {paramDescriptions[key]}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // tooltip에서 보안 관련 정보 추출
  const securityInfo = step.tooltip?.type === 'security' ? step.tooltip : null;

  // 화살표 방향 판단 (from === to 이면 self-call)
  const isSelfCall = step.from === step.to;
  const isRequest = !isSelfCall && step.from && step.to; // 일반적인 요청
  const isResponse = false; // 응답은 별도의 화살표로 표시되어야 함

  // 실제로는 대부분 단방향 화살표이므로, 해당 화살표가 나타내는 것만 표시
  const showRequest = data?.request && !data?.response?.status;
  const showResponse = data?.response && !data?.request?.method;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-x-4 top-[10%] bottom-[10%] md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-[800px] bg-white rounded-xl shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{step.label}</h2>
                {step.sublabel && (
                  <p className="text-sm text-gray-600 mt-1">{step.sublabel}</p>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* FE_CALLBACK 검증 설명 (1-1 단계) */}
              {step.id === 'fe-callback-verify' && (
                <FECallbackVerification
                  data={data || {}}
                />
              )}

              {/* PKCE 설명 (1-2 단계) */}
              {step.id === 'pkce-1' && (
                <PKCEExplanation
                  data={data?.response?.body?.['실제 생성된 값'] || {
                    state: 'abc123def456',
                    code_verifier: 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk',
                    code_challenge: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
                    code_challenge_method: 'S256'
                  }}
                />
              )}

              {/* IdP 요청 검증 (3-1 단계) */}
              {step.id === 'idp-recognition' && (
                <IdPRecognition
                  data={data?.response?.body?.['3. 세션에 임시 저장'] || {}}
                />
              )}

              {/* State 검증 설명 (6번 단계) */}
              {step.id === 'code-2' && (
                <StateVerification
                  data={data?.response?.body?.['✅ State 검증 (현재 단계)'] || {
                    state: 'abc123def456'
                  }}
                />
              )}

              {/* 토큰 교환 설명 (7번 단계) */}
              {step.id === 'token-1' && (
                <TokenExchange
                  data={data?.request?.body || {}}
                />
              )}

              {/* PKCE 검증 설명 (8번 단계) */}
              {step.id === 'pkce-verify' && (
                <PKCEVerification
                  data={data?.response?.body || {}}
                />
              )}

              {/* 토큰 응답 설명 (9번 단계) */}
              {step.id === 'token-2' && (
                <TokenResponse
                  data={data?.response?.body || {}}
                />
              )}

              {/* Discovery Document 요청 (10번 단계) */}
              {step.id === 'discovery-1' && (
                <DiscoveryDocument
                  isRequest={true}
                />
              )}

              {/* Discovery Document 응답 (11번 단계) */}
              {step.id === 'discovery-2' && (
                <DiscoveryDocument
                  data={data?.response?.body || {}}
                  isRequest={false}
                />
              )}

              {/* JWKS 요청 (12번 단계) */}
              {step.id === 'jwks-1' && (
                <JWKSDocument
                  isRequest={true}
                />
              )}

              {/* JWKS 응답 (13번 단계) */}
              {step.id === 'jwks-2' && (
                <JWKSDocument
                  data={data?.response?.body || {}}
                  isRequest={false}
                />
              )}

              {/* ID Token 검증 시각화 (14번 단계) */}
              {step.id === 'verify-1' && (
                <IDTokenVerification
                  data={
                    data?.response?.body ? {
                      signature_valid: data.response.body.signature_valid as boolean,
                      iss_match: data.response.body.iss_match as boolean,
                      aud_match: data.response.body.aud_match as boolean,
                      exp_valid: data.response.body.exp_valid as boolean,
                      at_hash: data.response.body.at_hash as boolean
                    } : {
                      signature_valid: true,
                      iss_match: true,
                      aud_match: true,
                      exp_valid: true,
                      at_hash: true
                    }
                  }
                />
              )}

              {/* 세션 생성 및 로그인 완료 (15번 단계) */}
              {step.id === 'session-1' && (
                <SessionComplete />
              )}

              {/* Security Info Section */}
              {securityInfo && step.id !== 'verify-1' && (
                <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h3 className="text-lg font-semibold text-blue-900 mb-3">
                    {securityInfo.title}
                  </h3>
                  {securityInfo.content && (
                    <div className="prose prose-sm max-w-none">
                      <div
                        className="text-sm text-gray-700 whitespace-pre-wrap"
                        dangerouslySetInnerHTML={{
                          __html: securityInfo.content
                            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                            .replace(/```javascript([\s\S]*?)```/g, '<pre class="bg-gray-900 text-white p-3 rounded mt-2 mb-2 overflow-x-auto"><code>$1</code></pre>')
                            .replace(/`(.*?)`/g, '<code class="bg-gray-200 px-1 py-0.5 rounded">$1</code>')
                            .replace(/•/g, '• ')
                        }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Request Section - request가 있고 response가 없거나, 명시적 request인 경우만 표시 */}
              {data?.request && step.id !== 'verify-1' && step.id !== 'token-1' && step.id !== 'discovery-1' && step.id !== 'jwks-1' && step.id !== 'fe-callback-verify' && !data?.response && (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">요청 (Request)</h3>
                    <button
                      onClick={() => copyToClipboard(formatJson(data.request), 'request')}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      {copiedSection === 'request' ? (
                        <>
                          <Check className="w-4 h-4 text-green-600" />
                          <span className="text-green-600">복사됨</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>전체 복사</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="space-y-3">
                    {data.request.method && (
                      <div className="flex items-start gap-3">
                        <span className="text-sm font-medium text-gray-600 min-w-[80px]">Method:</span>
                        <span className="text-sm font-mono bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {data.request.method}
                        </span>
                      </div>
                    )}

                    {/* URL과 Params를 함께 표시 (GET 요청인 경우) */}
                    {data.request.url && data.request.params && data.request.method === 'GET' ? (
                      <div className="flex items-start gap-3">
                        <span className="text-sm font-medium text-gray-600 min-w-[80px]">URL:</span>
                        <div className="flex-1">
                          {formatUrlWithParams(data.request.url, data.request.params)}
                        </div>
                      </div>
                    ) : (
                      <>
                        {data.request.url && (
                          <div className="flex items-start gap-3">
                            <span className="text-sm font-medium text-gray-600 min-w-[80px]">URL:</span>
                            <div className="flex-1">
                              {data.request.params ? (
                                formatUrlWithParams(data.request.url, data.request.params)
                              ) : (
                                <code className="text-sm bg-gray-100 px-2 py-1 rounded block break-all">
                                  {data.request.url}
                                </code>
                              )}
                            </div>
                          </div>
                        )}

                        {/* POST 요청의 경우 params를 Body로 표시 */}
                        {data.request.params && data.request.method === 'POST' && (
                          <div className="flex items-start gap-3">
                            <span className="text-sm font-medium text-gray-600 min-w-[80px]">Form Data:</span>
                            <div className="flex-1">
                              <pre className="text-xs bg-gray-900 text-gray-100 p-3 rounded overflow-x-auto">
                                {formatJson(data.request.params)}
                              </pre>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {data.request.headers && Object.keys(data.request.headers).length > 0 && (
                      <div className="flex items-start gap-3">
                        <span className="text-sm font-medium text-gray-600 min-w-[80px]">Headers:</span>
                        <div className="flex-1">
                          <pre className="text-xs bg-gray-900 text-gray-100 p-3 rounded overflow-x-auto">
                            {formatJson(data.request.headers)}
                          </pre>
                        </div>
                      </div>
                    )}

                    {data.request.body && (
                      <div className="flex items-start gap-3">
                        <span className="text-sm font-medium text-gray-600 min-w-[80px]">Body:</span>
                        <div className="flex-1">
                          <pre className="text-xs bg-gray-900 text-gray-100 p-3 rounded overflow-x-auto">
                            {formatJson(data.request.body)}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Self-call 또는 Internal 처리 (Backend → Backend) - 커스텀 컴포넌트 사용 단계 제외 */}
              {isSelfCall && data?.response?.status === 'internal' && data?.response?.body &&
               step.id !== 'pkce-1' && step.id !== 'idp-recognition' && step.id !== 'code-2' && step.id !== 'pkce-verify' && step.id !== 'token-2' && step.id !== 'verify-1' && (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">내부 처리 (Internal Process)</h3>
                  </div>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg">
                    <pre className="text-xs overflow-x-auto">
                      {formatJson(data.response.body)}
                    </pre>
                  </div>
                </div>
              )}

              {/* Response Section - response가 있고 request가 없는 경우만 표시 */}
              {data?.response && step.id !== 'verify-1' && step.id !== 'token-2' && step.id !== 'discovery-2' && step.id !== 'jwks-2' && step.id !== 'session-1' && step.id !== 'fe-callback-verify' && !data?.request && data?.response?.status !== 'internal' && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">응답 (Response)</h3>
                    <div className="flex items-center gap-2">
                      {data.response.externalLink && (
                        <a
                          href={data.response.externalLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors"
                        >
                          <span>🔗 실제 URL 열기</span>
                        </a>
                      )}
                      <button
                        onClick={() => copyToClipboard(formatJson(data.response), 'response')}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                      >
                        {copiedSection === 'response' ? (
                          <>
                            <Check className="w-4 h-4 text-green-600" />
                            <span className="text-green-600">복사됨</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>전체 복사</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {data.response.status && (
                      <div className="flex items-start gap-3">
                        <span className="text-sm font-medium text-gray-600 min-w-[80px]">Status:</span>
                        <span className={`text-sm font-mono px-2 py-1 rounded ${
                          typeof data.response.status === 'number' && data.response.status < 400
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {data.response.status}
                        </span>
                      </div>
                    )}

                    {/* Location 헤더 특별 처리 (302 Redirect) */}
                    {data.response.headers?.Location && (
                      <div className="flex items-start gap-3">
                        <span className="text-sm font-medium text-gray-600 min-w-[80px]">Redirect:</span>
                        <div className="flex-1">
                          {(() => {
                            const location = data.response.headers.Location;
                            try {
                              const url = new URL(location);
                              const params: Record<string, string> = {};
                              url.searchParams.forEach((value, key) => {
                                params[key] = value;
                              });
                              return formatUrlWithParams(url.origin + url.pathname, params);
                            } catch {
                              // URL 파싱 실패 시 일반 텍스트로 표시
                              return (
                                <code className="text-sm bg-gray-100 px-2 py-1 rounded block break-all">
                                  {location}
                                </code>
                              );
                            }
                          })()}
                        </div>
                      </div>
                    )}

                    {/* 나머지 헤더들 */}
                    {data.response.headers && Object.keys(data.response.headers).length > 0 && (
                      <div className="flex items-start gap-3">
                        <span className="text-sm font-medium text-gray-600 min-w-[80px]">Headers:</span>
                        <div className="flex-1">
                          <pre className="text-xs bg-gray-900 text-gray-100 p-3 rounded overflow-x-auto">
                            {formatJson(
                              Object.fromEntries(
                                Object.entries(data.response.headers).filter(([key]) => key !== 'Location')
                              )
                            )}
                          </pre>
                        </div>
                      </div>
                    )}

                    {data.response.body && (
                      <div className="flex items-start gap-3">
                        <span className="text-sm font-medium text-gray-600 min-w-[80px]">Body:</span>
                        <div className="flex-1">
                          <pre className="text-xs bg-gray-900 text-gray-100 p-3 rounded overflow-x-auto max-h-96">
                            {formatJson(data.response.body)}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* No Data Message */}
              {!data?.request && !data?.response && !securityInfo && (
                <div className="text-center py-12 text-gray-500">
                  <p>이 단계에 대한 상세 데이터가 없습니다.</p>
                  <p className="text-sm mt-2">실제 요청을 실행하면 여기에 표시됩니다.</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  Step ID: <code className="bg-gray-200 px-1 py-0.5 rounded">{step.id}</code>
                </div>
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
                >
                  닫기
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
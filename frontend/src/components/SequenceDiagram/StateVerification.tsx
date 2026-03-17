import { Shield, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

interface StateVerificationProps {
  data?: any;
}

export function StateVerification({ data }: StateVerificationProps) {
  const receivedState = data?.state || 'abc123def456';
  const sessionState = data?.state || 'abc123def456';

  return (
    <div className="space-y-6">
      {/* State란? */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="w-5 h-5 text-purple-600" />
          <h3 className="text-lg font-bold text-purple-900">🛡️ State란?</h3>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-gray-700">
            <strong>목적:</strong> CSRF (Cross-Site Request Forgery) 공격 방지
          </p>
          <p className="text-gray-600">
            공격자가 임의로 만든 인증 요청으로부터 사용자를 보호합니다.
          </p>
          <p className="text-gray-600">
            <strong>일회용:</strong> State는 한 번만 사용되고 폐기됩니다.
          </p>
        </div>
      </div>

      {/* State 생성 (1-2 단계에서) */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 mb-3">📝 State 생성 (1-2 단계에서)</h4>
        <div className="space-y-3">
          <div className="bg-white border border-blue-200 p-3 rounded-lg">
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <div>
                  <strong>생성 방법:</strong> 암호학적으로 안전한 랜덤 문자열 생성
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <div>
                  <strong>예제:</strong> <code className="text-purple-600 bg-purple-50 px-1 rounded">abc123def456ghi789</code>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <div>
                  <strong>저장 위치:</strong> 백엔드 세션에 저장
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <div>
                  <strong>IdP 전달:</strong> Authorization 요청 시 state 파라미터로 전달
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* State 검증 과정 */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <h4 className="font-semibold text-green-900">✅ State 검증 (현재 단계)</h4>
        </div>

        <div className="space-y-3">
          {/* 검증 단계 */}
          <div className="bg-white border border-green-200 p-3 rounded-lg space-y-3">
            <div className="flex items-start gap-3">
              <div className="bg-green-100 p-1.5 rounded font-semibold text-green-700 text-sm">1</div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">IdP로부터 받은 state</p>
                <code className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded mt-1 inline-block">
                  {receivedState}
                </code>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="bg-green-100 p-1.5 rounded font-semibold text-green-700 text-sm">2</div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">세션에 저장된 state</p>
                <code className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded mt-1 inline-block">
                  {sessionState}
                </code>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="bg-green-100 p-1.5 rounded font-semibold text-green-700 text-sm">3</div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">비교 방법</p>
                <code className="text-xs text-gray-700 bg-gray-100 px-2 py-1 rounded mt-1 inline-block">
                  received_state === session_state
                </code>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="bg-green-100 p-1.5 rounded font-semibold text-green-700 text-sm">4</div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">비교 결과</p>
                <div className="flex items-center gap-2 mt-1">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-700 font-semibold">✅ 일치</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 검증 실패 시 */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <XCircle className="w-5 h-5 text-red-600" />
          <h4 className="font-semibold text-red-900">❌ 검증 실패 시</h4>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5" />
            <div>
              <strong>동작:</strong> 인증 프로세스 즉시 중단
            </div>
          </div>
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5" />
            <div>
              <strong>응답:</strong> <code className="text-red-600 bg-red-100 px-1 rounded">400 Bad Request - Invalid state parameter</code>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5" />
            <div>
              <strong>이유:</strong> 공격자가 임의로 만든 요청일 가능성
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Shield className="w-4 h-4 text-red-600 mt-0.5" />
            <div>
              <strong>보안 효과:</strong> CSRF 공격 차단
            </div>
          </div>
        </div>
      </div>

      {/* 검증 성공 시 */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <h4 className="font-semibold text-green-900">✅ 검증 성공 시</h4>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
            <div>
              <strong>동작:</strong> 다음 단계(7번 토큰 교환) 진행
            </div>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
            <div>
              <strong>세션 처리:</strong> state 값을 세션에서 삭제 (일회용)
            </div>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
            <div>
              <strong>보안 확인:</strong> 정상적인 인증 요청임이 확인됨
            </div>
          </div>
        </div>
      </div>

      {/* 최종 결과 */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-300 rounded-lg p-4">
        <div className="flex items-center gap-2">
          <CheckCircle className="w-6 h-6 text-green-600" />
          <h4 className="font-semibold text-green-900 text-lg">
            ✅ State 검증 성공 - 안전하게 토큰 교환 진행
          </h4>
        </div>
      </div>
    </div>
  );
}

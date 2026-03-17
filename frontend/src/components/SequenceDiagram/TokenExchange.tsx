import { Key, ArrowRight, Lock, Shield, CheckCircle } from 'lucide-react';

interface TokenExchangeProps {
  data?: any;
}

export function TokenExchange({ data }: TokenExchangeProps) {
  const code = data?.code || 'AUTH_CODE_abc123...';
  const codeVerifier = data?.code_verifier || 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
  const clientId = data?.client_id || '8efaeca6-6ef4-4c3b-8208-e0a386f9ce45';

  return (
    <div className="space-y-6">
      {/* 제목 */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <Key className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-bold text-blue-900">토큰 교환 (Token Exchange)</h3>
        </div>
        <p className="text-sm text-gray-700">
          Authorization Code를 실제 토큰(ID Token, Access Token)으로 교환하는 단계입니다.
        </p>
      </div>

      {/* Authorization Code란? */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <ArrowRight className="w-5 h-5 text-yellow-600" />
          <h4 className="font-semibold text-yellow-900">💳 Authorization Code란?</h4>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <span className="text-yellow-600">•</span>
            <p className="text-gray-700">
              <strong>일종의 "교환권"</strong> - ID Token과 Access Token을 받기 위한 일회용 티켓
            </p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-yellow-600">•</span>
            <p className="text-gray-700">
              <strong>짧은 유효시간</strong> - 보통 1~10분 이내에만 사용 가능
            </p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-yellow-600">•</span>
            <p className="text-gray-700">
              <strong>일회용</strong> - 한 번 사용하면 폐기됨
            </p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-yellow-600">•</span>
            <p className="text-gray-700">
              <strong>보안상 중요</strong> - Code만으로는 토큰을 받을 수 없음 (PKCE 검증 필요)
            </p>
          </div>
        </div>
      </div>

      {/* 교환 과정 시각화 */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 mb-4">🔄 교환 과정</h4>

        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-3 text-center flex-1">
            <div className="text-xs text-gray-600 mb-1">가진 것</div>
            <div className="font-semibold text-yellow-700 text-sm">Authorization Code</div>
            <div className="text-xs text-gray-500 mt-1">(교환권)</div>
          </div>

          <ArrowRight className="w-6 h-6 text-gray-400" />

          <div className="bg-green-100 border border-green-300 rounded-lg p-3 text-center flex-1">
            <div className="text-xs text-gray-600 mb-1">받을 것</div>
            <div className="font-semibold text-green-700 text-sm">ID Token + Access Token</div>
            <div className="text-xs text-gray-500 mt-1">(진짜 토큰)</div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded p-3 text-sm text-gray-700">
          <p className="font-semibold text-blue-900 mb-2">왜 직접 토큰을 안 주고 Code를 거쳐가나요?</p>
          <div className="space-y-1 text-xs">
            <p>• <strong>보안 강화:</strong> 브라우저(프론트엔드)에 토큰이 노출되지 않음</p>
            <p>• <strong>PKCE 검증:</strong> Code만 탈취해도 토큰 교환 불가</p>
            <p>• <strong>백채널 통신:</strong> 백엔드 ↔ IdP 간 안전한 서버 통신으로 토큰 전달</p>
          </div>
        </div>
      </div>

      {/* 요청 내용 */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 mb-3">📤 POST /oauth/token 요청 내용</h4>

        <div className="space-y-3">
          <div className="bg-gray-50 p-3 rounded border border-gray-200">
            <div className="flex items-center gap-2 mb-1">
              <Key className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-semibold text-gray-700">grant_type</span>
            </div>
            <code className="text-xs text-blue-600">authorization_code</code>
            <p className="text-xs text-gray-500 mt-1">인증 코드 방식으로 토큰을 요청함</p>
          </div>

          <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
            <div className="flex items-center gap-2 mb-1">
              <Key className="w-4 h-4 text-yellow-600" />
              <span className="text-xs font-semibold text-gray-700">code</span>
            </div>
            <code className="text-xs text-yellow-600 break-all">{code}</code>
            <p className="text-xs text-gray-500 mt-1">5번 단계에서 받은 Authorization Code</p>
          </div>

          <div className="bg-purple-50 p-3 rounded border border-purple-200">
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-4 h-4 text-purple-600" />
              <span className="text-xs font-semibold text-gray-700">code_verifier</span>
            </div>
            <code className="text-xs text-purple-600 break-all">{codeVerifier}</code>
            <p className="text-xs text-gray-500 mt-1">PKCE 검증용 - 1-2 단계에서 생성한 원본값</p>
          </div>

          <div className="bg-blue-50 p-3 rounded border border-blue-200">
            <div className="flex items-center gap-2 mb-1">
              <Key className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-semibold text-gray-700">client_id</span>
            </div>
            <code className="text-xs text-blue-600 break-all">{clientId}</code>
            <p className="text-xs text-gray-500 mt-1">애플리케이션 식별자</p>
          </div>

          <div className="bg-red-50 p-3 rounded border border-red-200">
            <div className="flex items-center gap-2 mb-1">
              <Lock className="w-4 h-4 text-red-600" />
              <span className="text-xs font-semibold text-gray-700">client_secret</span>
            </div>
            <code className="text-xs text-red-600">****</code>
            <p className="text-xs text-gray-500 mt-1">클라이언트 비밀키 (기밀 클라이언트만 사용)</p>
          </div>
        </div>
      </div>

      {/* IdP가 검증할 것 */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <h4 className="font-semibold text-purple-900 mb-3">🔍 IdP가 검증할 것 (8번 단계)</h4>
        <div className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
            <div>
              <strong>Code 유효성:</strong> 유효한 Code인가? 만료되지 않았나?
            </div>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
            <div>
              <strong>PKCE 검증:</strong> SHA256(code_verifier) == code_challenge?
            </div>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
            <div>
              <strong>Client 검증:</strong> 등록된 client_id인가?
            </div>
          </div>
        </div>
      </div>

      {/* 받을 토큰들 */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h4 className="font-semibold text-green-900 mb-3">🎁 받을 토큰들 (9번 단계)</h4>
        <div className="space-y-3">
          <div className="bg-white border border-green-300 p-3 rounded">
            <div className="flex items-center gap-2 mb-1">
              <Key className="w-4 h-4 text-green-600" />
              <span className="text-sm font-semibold text-gray-900">ID Token</span>
            </div>
            <p className="text-xs text-gray-600">사용자 신원 정보가 담긴 JWT (이름, 이메일 등)</p>
          </div>

          <div className="bg-white border border-green-300 p-3 rounded">
            <div className="flex items-center gap-2 mb-1">
              <Key className="w-4 h-4 text-green-600" />
              <span className="text-sm font-semibold text-gray-900">Access Token</span>
            </div>
            <p className="text-xs text-gray-600">API 호출 시 사용하는 권한 토큰</p>
          </div>

          <div className="bg-white border border-green-300 p-3 rounded">
            <div className="flex items-center gap-2 mb-1">
              <Key className="w-4 h-4 text-green-600" />
              <span className="text-sm font-semibold text-gray-900">Refresh Token (선택)</span>
            </div>
            <p className="text-xs text-gray-600">Access Token 갱신용 (offline_access 권한 필요)</p>
          </div>
        </div>
      </div>

      {/* 최종 정리 */}
      <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-300 rounded-lg p-4">
        <div className="flex items-start gap-2">
          <CheckCircle className="w-6 h-6 text-green-600 mt-0.5" />
          <div>
            <h4 className="font-semibold text-gray-900 mb-1">✅ 핵심 요약</h4>
            <p className="text-sm text-gray-700">
              Authorization Code(교환권)를 제출하고, PKCE로 본인임을 증명하여,
              실제 사용 가능한 <strong className="text-green-700">ID Token</strong>과 <strong className="text-blue-700">Access Token</strong>을 받아옵니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

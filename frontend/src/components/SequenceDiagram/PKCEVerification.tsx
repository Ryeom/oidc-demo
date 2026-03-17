import { Shield, Hash, CheckCircle, XCircle, ArrowRight, Lock } from 'lucide-react';

interface PKCEVerificationProps {
  data?: any;
}

export function PKCEVerification({ data }: PKCEVerificationProps) {
  const receivedVerifier = data?.received_verifier || 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
  const calculatedChallenge = data?.calculated_challenge || 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM';
  const storedChallenge = data?.stored_challenge || 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM';

  return (
    <div className="space-y-6">
      {/* 제목 */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="w-5 h-5 text-purple-600" />
          <h3 className="text-lg font-bold text-purple-900">🔐 PKCE 검증 (IdP 측)</h3>
        </div>
        <p className="text-sm text-gray-700">
          IdP가 받은 <code className="text-purple-600 bg-purple-100 px-1 rounded">code_verifier</code>를 검증하여
          토큰을 줘도 되는지 확인하는 단계입니다.
        </p>
      </div>

      {/* 왜 검증하나? */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <h4 className="font-semibold text-red-900 mb-3">🚨 PKCE 검증이 왜 필요한가?</h4>
        <div className="space-y-3 text-sm">
          <div className="bg-white border border-red-200 p-3 rounded">
            <p className="font-semibold text-gray-900 mb-2">공격 시나리오: Code 탈취</p>
            <div className="space-y-1 text-xs text-gray-700">
              <p>1️⃣ 공격자가 네트워크 스니핑으로 Authorization Code를 탈취</p>
              <p>2️⃣ 공격자가 탈취한 Code로 토큰 요청 시도</p>
              <p>3️⃣ <strong className="text-red-600">하지만 code_verifier가 없으면?</strong></p>
              <p className="text-green-700">→ ✅ IdP가 거부! 토큰 발급 실패</p>
            </div>
          </div>
          <p className="text-gray-700">
            <strong>핵심:</strong> Code만 있어도 소용 없음. code_verifier(비밀값)가 필수!
          </p>
        </div>
      </div>

      {/* 검증 과정 */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 mb-4">✅ PKCE 검증 과정 (3단계)</h4>

        <div className="space-y-4">
          {/* Step 1 */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-start gap-3 mb-3">
              <div className="bg-blue-600 text-white p-1.5 rounded font-bold text-sm">1</div>
              <div className="flex-1">
                <h5 className="font-semibold text-blue-900 mb-2">백엔드로부터 code_verifier 수신</h5>
                <p className="text-xs text-gray-600 mb-2">7번 단계의 POST /oauth/token 요청에 포함됨</p>
              </div>
            </div>
            <div className="ml-9 bg-white p-3 rounded border border-blue-300">
              <p className="text-xs text-gray-600 mb-1">받은 code_verifier</p>
              <code className="text-xs text-blue-600 break-all font-mono">{receivedVerifier}</code>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <div className="flex items-start gap-3 mb-3">
              <div className="bg-purple-600 text-white p-1.5 rounded font-bold text-sm">2</div>
              <div className="flex-1">
                <h5 className="font-semibold text-purple-900 mb-2">받은 verifier를 SHA256으로 해시</h5>
                <p className="text-xs text-gray-600 mb-2">IdP가 직접 계산하여 challenge 재생성</p>
              </div>
            </div>

            <div className="ml-9 space-y-3">
              {/* 계산 과정 시각화 */}
              <div className="flex items-center gap-2 text-xs">
                <div className="bg-white p-2 rounded border border-purple-300 flex-1">
                  <span className="text-gray-600">code_verifier</span>
                  <code className="block text-purple-600 truncate mt-1">{receivedVerifier}</code>
                </div>
                <ArrowRight className="w-4 h-4 text-purple-400 flex-shrink-0" />
                <div className="bg-purple-200 px-3 py-2 rounded flex-shrink-0">
                  <Hash className="w-4 h-4 text-purple-700 inline mr-1" />
                  <span className="font-semibold text-purple-900">SHA256</span>
                </div>
                <ArrowRight className="w-4 h-4 text-purple-400 flex-shrink-0" />
                <div className="bg-white p-2 rounded border border-purple-300 flex-1">
                  <span className="text-gray-600">calculated_challenge</span>
                  <code className="block text-green-600 truncate mt-1">{calculatedChallenge}</code>
                </div>
              </div>

              <div className="bg-white p-3 rounded border border-purple-300">
                <p className="text-xs text-gray-600 mb-1">계산 공식</p>
                <code className="text-xs text-purple-700 font-mono">
                  SHA256(code_verifier) → Base64URL
                </code>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-start gap-3 mb-3">
              <div className="bg-green-600 text-white p-1.5 rounded font-bold text-sm">3</div>
              <div className="flex-1">
                <h5 className="font-semibold text-green-900 mb-2">저장된 challenge와 비교</h5>
                <p className="text-xs text-gray-600 mb-2">3-1 단계에서 세션에 저장한 code_challenge와 비교</p>
              </div>
            </div>

            <div className="ml-9 space-y-3">
              <div className="bg-white p-3 rounded border border-green-300">
                <p className="text-xs text-gray-600 mb-1">계산한 challenge</p>
                <code className="text-xs text-green-600 break-all font-mono">{calculatedChallenge}</code>
              </div>

              <div className="bg-white p-3 rounded border border-green-300">
                <p className="text-xs text-gray-600 mb-1">세션에 저장된 challenge (3-1에서)</p>
                <code className="text-xs text-blue-600 break-all font-mono">{storedChallenge}</code>
              </div>

              <div className="bg-yellow-50 border border-yellow-300 p-3 rounded">
                <p className="text-xs font-mono text-gray-700">
                  if (calculated_challenge === stored_challenge)
                </p>
              </div>

              <div className="bg-green-100 border border-green-400 p-3 rounded flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div className="flex-1">
                  <p className="font-semibold text-green-900">✅ 일치!</p>
                  <p className="text-xs text-green-700 mt-1">정당한 백엔드가 요청한 것이 확인됨</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 검증 결과 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 성공 시 */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <h4 className="font-semibold text-green-900">✅ 검증 성공 시</h4>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <span className="text-green-600">•</span>
              <p className="text-gray-700">9번 단계로 진행</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-green-600">•</span>
              <p className="text-gray-700">ID Token, Access Token 발급</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-green-600">•</span>
              <p className="text-gray-700">인증 완료</p>
            </div>
          </div>
        </div>

        {/* 실패 시 */}
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <XCircle className="w-5 h-5 text-red-600" />
            <h4 className="font-semibold text-red-900">❌ 검증 실패 시</h4>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <span className="text-red-600">•</span>
              <p className="text-gray-700">토큰 발급 거부</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-red-600">•</span>
              <p className="text-gray-700">
                <code className="bg-red-100 px-1 rounded text-xs">400 Bad Request</code> 응답
              </p>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-red-600">•</span>
              <p className="text-gray-700">공격 차단 성공</p>
            </div>
          </div>
        </div>
      </div>

      {/* 보안 효과 */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-300 rounded-lg p-4">
        <div className="flex items-start gap-2">
          <Lock className="w-6 h-6 text-purple-600 mt-0.5" />
          <div>
            <h4 className="font-semibold text-purple-900 mb-2">🔐 PKCE의 보안 효과</h4>
            <div className="space-y-1 text-sm text-gray-700">
              <p>✅ <strong>Code 탈취 방어:</strong> Authorization Code만 훔쳐도 토큰 발급 불가</p>
              <p>✅ <strong>단방향 보안:</strong> code_challenge로부터 code_verifier 역산 불가능 (SHA256)</p>
              <p>✅ <strong>중간자 공격 방어:</strong> 네트워크 스니핑으로 Code를 가로채도 무용지물</p>
              <p>✅ <strong>공개 클라이언트 보호:</strong> Client Secret 없이도 안전한 인증 가능</p>
            </div>
          </div>
        </div>
      </div>

      {/* 최종 결과 */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-300 rounded-lg p-4">
        <div className="flex items-center gap-2">
          <CheckCircle className="w-6 h-6 text-green-600" />
          <h4 className="font-semibold text-green-900 text-lg">
            ✅ PKCE 검증 성공 - 안전하게 토큰 발급 진행
          </h4>
        </div>
      </div>
    </div>
  );
}

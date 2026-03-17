import { Shield, Key, Hash, ArrowRight, Lock, CheckCircle } from 'lucide-react';

interface PKCEExplanationProps {
  data?: any;
}

export function PKCEExplanation({ data }: PKCEExplanationProps) {
  return (
    <div className="space-y-6">
      {/* PKCE 소개 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-bold text-blue-900">PKCE란 무엇인가?</h3>
        </div>
        <div className="space-y-2 text-sm">
          <p>
            <strong>Proof Key for Code Exchange</strong> (발음: 픽시/Pixie)
          </p>
          <p className="text-gray-700">
            OAuth 2.0의 Authorization Code Flow를 더 안전하게 만드는 보안 확장 기술입니다.
            특히 모바일 앱이나 SPA(Single Page Application)처럼 클라이언트 시크릿을 안전하게 보관할 수 없는
            공개 클라이언트(Public Client)를 위해 설계되었습니다.
          </p>
        </div>
      </div>

      {/* 왜 필요한가? */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <h4 className="font-semibold text-red-900 mb-3">🚨 PKCE가 없다면 발생할 수 있는 문제</h4>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="bg-red-100 p-1 rounded">
              <span className="text-red-600 text-sm font-mono">1</span>
            </div>
            <div className="text-sm">
              <strong>Authorization Code 가로채기</strong>
              <p className="text-gray-600 mt-1">
                네트워크 스니핑, 악성 앱, 또는 리다이렉트 URL 조작으로 Code를 탈취
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="bg-red-100 p-1 rounded">
              <span className="text-red-600 text-sm font-mono">2</span>
            </div>
            <div className="text-sm">
              <strong>토큰 탈취</strong>
              <p className="text-gray-600 mt-1">
                훔친 Code로 정상적으로 토큰을 교환하여 사용자 계정 접근
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* PKCE 작동 원리 */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 mb-4">⚙️ PKCE 작동 원리</h4>

        {/* Step 1: Verifier 생성 */}
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Key className="w-4 h-4 text-gray-600" />
            <span className="font-semibold text-sm">Step 1: Code Verifier 생성</span>
          </div>
          <div className="ml-6 space-y-2">
            <p className="text-sm text-gray-700">
              43-128자의 암호학적으로 안전한 랜덤 문자열 생성
            </p>
            <div className="bg-white p-2 rounded border border-gray-300">
              <code className="text-xs text-blue-600 break-all">
                dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
              </code>
            </div>
            <p className="text-xs text-gray-500">
              💾 백엔드 세션에 안전하게 저장 (절대 외부 노출 금지)
            </p>
          </div>
        </div>

        {/* Step 2: Challenge 계산 */}
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Hash className="w-4 h-4 text-gray-600" />
            <span className="font-semibold text-sm">Step 2: Code Challenge 계산</span>
          </div>
          <div className="ml-6 space-y-2">
            <p className="text-sm text-gray-700">
              Code Verifier를 SHA256으로 해시한 후 Base64URL 인코딩
            </p>
            <div className="flex items-center gap-2 text-xs">
              <code className="bg-white p-1 rounded border text-blue-600">verifier</code>
              <ArrowRight className="w-3 h-3" />
              <span className="bg-gray-200 px-2 py-1 rounded">SHA256</span>
              <ArrowRight className="w-3 h-3" />
              <span className="bg-gray-200 px-2 py-1 rounded">Base64URL</span>
              <ArrowRight className="w-3 h-3" />
              <code className="bg-white p-1 rounded border text-green-600">challenge</code>
            </div>
            <div className="bg-white p-2 rounded border border-gray-300">
              <code className="text-xs text-green-600 break-all">
                E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
              </code>
            </div>
            <p className="text-xs text-gray-500">
              📤 IdP에 전송 (공개되어도 안전 - 역산 불가능)
            </p>
          </div>
        </div>

        {/* Step 3: 검증 */}
        <div className="p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Lock className="w-4 h-4 text-gray-600" />
            <span className="font-semibold text-sm">Step 3: 토큰 교환 시 검증</span>
          </div>
          <div className="ml-6 space-y-2">
            <p className="text-sm text-gray-700">
              백엔드가 Code Verifier를 IdP에 전송하면, IdP가 검증:
            </p>
            <div className="bg-yellow-50 border border-yellow-300 p-2 rounded text-xs">
              <code>SHA256(received_verifier) === stored_challenge</code>
            </div>
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle className="w-4 h-4" />
              <span>일치하면 토큰 발급, 불일치하면 거부</span>
            </div>
          </div>
        </div>
      </div>

      {/* 보안 효과 */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h4 className="font-semibold text-green-900 mb-3">✅ PKCE의 보안 효과</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
            <div className="text-sm">
              <strong>Code 탈취 방지</strong>
              <p className="text-gray-600">Code만으로는 토큰 교환 불가</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
            <div className="text-sm">
              <strong>중간자 공격 방어</strong>
              <p className="text-gray-600">Verifier 없이는 인증 불가</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
            <div className="text-sm">
              <strong>단방향 보안</strong>
              <p className="text-gray-600">Challenge로 Verifier 역산 불가</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
            <div className="text-sm">
              <strong>일회용 사용</strong>
              <p className="text-gray-600">한 번 사용 후 폐기</p>
            </div>
          </div>
        </div>
      </div>

      {/* State 준비 */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="w-5 h-5 text-purple-600" />
          <h4 className="font-semibold text-purple-900">🛡️ State 준비 (CSRF 방지)</h4>
        </div>
        <div className="space-y-3">
          <div className="text-sm">
            <p className="text-gray-700 mb-2">
              <strong>목적:</strong> CSRF (Cross-Site Request Forgery) 공격 방지
            </p>
            <p className="text-gray-600">
              공격자가 임의로 만든 인증 요청으로부터 사용자를 보호합니다.
            </p>
          </div>

          <div className="bg-white border border-purple-200 p-3 rounded-lg">
            <p className="text-sm font-semibold text-gray-900 mb-2">생성 방법</p>
            <div className="space-y-1 text-sm text-gray-700">
              <p>• 암호학적으로 안전한 랜덤 문자열 생성</p>
              <p>• 예제: <code className="text-purple-600 bg-purple-50 px-1 rounded">abc123def456ghi789</code></p>
              <p>• 저장 위치: 백엔드 세션에 저장</p>
              <p>• 검증 시점: 6번 단계 (IdP로부터 redirect 받을 때)</p>
            </div>
          </div>
        </div>
      </div>

      {/* 실제 생성된 값 */}
      {data && (
        <div className="bg-gray-50 border border-gray-300 rounded-lg p-4">
          <h4 className="font-semibold text-gray-900 mb-3">🔧 실제 생성된 값</h4>
          <div className="space-y-2 text-sm font-mono">
            <div>
              <span className="text-gray-600">State:</span>
              <code className="ml-2 text-blue-600">{data.state || 'abc123def456'}</code>
            </div>
            <div>
              <span className="text-gray-600">Verifier:</span>
              <code className="ml-2 text-blue-600 text-xs">
                {data.code_verifier || 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'}
              </code>
            </div>
            <div>
              <span className="text-gray-600">Challenge:</span>
              <code className="ml-2 text-green-600 text-xs">
                {data.code_challenge || 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM'}
              </code>
            </div>
            <div>
              <span className="text-gray-600">Method:</span>
              <code className="ml-2 text-purple-600">S256</code>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
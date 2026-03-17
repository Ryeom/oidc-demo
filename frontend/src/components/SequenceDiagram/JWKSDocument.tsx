import { Key, Shield, Lock, CheckCircle, RefreshCw, AlertTriangle } from 'lucide-react';

interface JWKSDocumentProps {
  data?: any;
  isRequest?: boolean;
}

export function JWKSDocument({ data, isRequest = false }: JWKSDocumentProps) {
  if (isRequest) {
    // 12번: JWKS 요청
    return (
      <div className="space-y-6">
        {/* 제목 */}
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Key className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-bold text-purple-900">🔑 JWKS 공개키 목록 요청</h3>
          </div>
          <p className="text-sm text-gray-700">
            ID Token 서명을 검증하기 위한 공개키 목록을 요청합니다.
          </p>
        </div>

        {/* JWKS가 뭔가? */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold text-blue-900 mb-3">❓ JWKS가 뭔가요?</h4>
          <div className="space-y-2 text-sm">
            <p className="text-gray-700">
              <strong>JWKS = JSON Web Key Set</strong>
            </p>
            <p className="text-gray-700">
              공개키들의 모음을 JSON 형태로 제공하는 표준 포맷입니다.
            </p>
            <div className="bg-white border border-blue-200 p-3 rounded mt-2">
              <p className="text-xs font-semibold text-gray-900 mb-1">간단히 말하면:</p>
              <p className="text-xs text-gray-700">
                IdP가 "내가 발급한 토큰이 진짜인지 검증할 수 있는 공개키들이야!" 하고 제공하는 파일
              </p>
            </div>
          </div>
        </div>

        {/* 왜 공개키가 필요한가? */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="font-semibold text-yellow-900 mb-3">🔐 왜 공개키가 필요한가?</h4>

          <div className="space-y-3">
            <div className="bg-white border border-yellow-200 p-3 rounded">
              <p className="text-sm font-semibold text-gray-900 mb-2">전자서명 원리</p>
              <div className="space-y-2 text-xs text-gray-700">
                <div className="flex items-center gap-2">
                  <div className="bg-red-100 px-2 py-1 rounded text-red-700 font-mono">개인키</div>
                  <span>→</span>
                  <span>IdP만 가지고 있음</span>
                  <span>→</span>
                  <span className="text-green-700 font-semibold">토큰에 서명</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="bg-green-100 px-2 py-1 rounded text-green-700 font-mono">공개키</div>
                  <span>→</span>
                  <span>누구나 가져갈 수 있음</span>
                  <span>→</span>
                  <span className="text-blue-700 font-semibold">서명 검증</span>
                </div>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 p-3 rounded">
              <p className="text-sm font-semibold text-red-900 mb-2">공개키 없이 검증하면?</p>
              <div className="space-y-1 text-xs text-gray-700">
                <p>❌ 공격자가 위조한 토큰을 진짜로 믿을 수 있음</p>
                <p>❌ 다른 IdP가 발급한 토큰을 받아들일 수 있음</p>
                <p>❌ 만료된 토큰을 계속 사용할 수 있음</p>
              </div>
            </div>
          </div>
        </div>

        {/* 요청 URL */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h4 className="font-semibold text-gray-900 mb-3">📤 요청 URL</h4>
          <div className="bg-gray-900 text-gray-100 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-400 font-semibold">GET</span>
              <code className="text-blue-400 text-sm break-all">
                https://login.microsoftonline.com/.../discovery/v2.0/keys
              </code>
            </div>
            <div className="text-xs text-gray-400 mt-2">
              💡 11번 단계 Discovery 응답의 <code className="text-yellow-400">jwks_uri</code>에서 가져온 URL
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 13번: JWKS 응답
  return (
    <div className="space-y-6">
      {/* 제목 */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="w-5 h-5 text-green-600" />
          <h3 className="text-lg font-bold text-green-900">🔑 JWKS 공개키 목록 응답</h3>
        </div>
        <p className="text-sm text-gray-700">
          IdP가 제공하는 공개키 목록입니다. 이 중에서 ID Token의 서명을 검증할 키를 찾습니다.
        </p>
      </div>

      {/* JWKS 구조 */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 mb-3">📦 JWKS 응답 구조</h4>

        <div className="space-y-3">
          <div className="bg-gray-50 p-3 rounded border border-gray-200">
            <code className="text-xs text-gray-700 block">
              {`{
  "keys": [
    {
      "kid": "nOo3ZDrODXEK1jKWhXslHR_KXEg",
      "kty": "RSA",
      "use": "sig",
      "alg": "RS256",
      "n": "q90K8ldWPfNiacNs...",
      "e": "AQAB",
      ...
    },
    { ... 다른 키들 ... }
  ]
}`}
            </code>
          </div>

          <div className="bg-blue-50 p-3 rounded border border-blue-200">
            <p className="text-xs font-semibold text-blue-900 mb-2">✓ 보통 여러 개의 키가 들어있음</p>
            <p className="text-xs text-gray-700">
              IdP는 보안을 위해 주기적으로 키를 교체(rotate)합니다.
              새 키로 전환하는 과정에서 이전 키와 새 키를 모두 제공합니다.
            </p>
          </div>
        </div>
      </div>

      {/* 공개키 필드 설명 */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 mb-3">🔍 각 공개키 필드 설명</h4>

        <div className="space-y-2">
          <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
            <div className="flex items-center gap-2 mb-1">
              <Key className="w-4 h-4 text-yellow-600" />
              <span className="text-sm font-semibold text-gray-900">kid (Key ID) ⭐</span>
            </div>
            <code className="text-xs text-yellow-700 block mb-1">nOo3ZDrODXEK1jKWhXslHR_KXEg</code>
            <p className="text-xs text-gray-600">
              <strong className="text-red-600">가장 중요!</strong> ID Token의 Header에 있는 <code className="bg-gray-200 px-1 rounded">kid</code>와
              일치하는 키를 찾아서 검증해야 함
            </p>
          </div>

          <div className="bg-blue-50 p-3 rounded border border-blue-200">
            <div className="flex items-center gap-2 mb-1">
              <Lock className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-semibold text-gray-900">kty (Key Type)</span>
            </div>
            <code className="text-xs text-blue-700 block mb-1">RSA</code>
            <p className="text-xs text-gray-600">
              암호화 알고리즘 종류 (대부분 RSA 사용)
            </p>
          </div>

          <div className="bg-purple-50 p-3 rounded border border-purple-200">
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-semibold text-gray-900">use (Public Key Use)</span>
            </div>
            <code className="text-xs text-purple-700 block mb-1">sig</code>
            <p className="text-xs text-gray-600">
              이 키의 용도 (sig = 서명용, enc = 암호화용)
            </p>
          </div>

          <div className="bg-green-50 p-3 rounded border border-green-200">
            <div className="flex items-center gap-2 mb-1">
              <Key className="w-4 h-4 text-green-600" />
              <span className="text-sm font-semibold text-gray-900">alg (Algorithm)</span>
            </div>
            <code className="text-xs text-green-700 block mb-1">RS256</code>
            <p className="text-xs text-gray-600">
              서명 알고리즘 (RS256 = RSA with SHA-256)
            </p>
          </div>

          <div className="bg-gray-50 p-3 rounded border border-gray-200">
            <div className="flex items-center gap-2 mb-1">
              <Key className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-semibold text-gray-900">n, e (RSA 공개키 구성요소)</span>
            </div>
            <p className="text-xs text-gray-600 mb-1">
              <strong>n:</strong> modulus (아주 큰 숫자, Base64URL 인코딩)
            </p>
            <p className="text-xs text-gray-600">
              <strong>e:</strong> exponent (보통 AQAB = 65537)
            </p>
            <p className="text-xs text-gray-500 mt-1">
              💡 실제 서명 검증에 사용되는 수학적 값들
            </p>
          </div>
        </div>
      </div>

      {/* kid 매칭 과정 */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <h4 className="font-semibold text-purple-900 mb-3">🎯 올바른 키 찾기 (kid 매칭)</h4>
        <div className="space-y-3">
          <div className="bg-white border border-purple-200 p-3 rounded">
            <p className="text-sm font-semibold text-gray-900 mb-2">14번 단계에서 할 일:</p>
            <div className="space-y-2 text-xs text-gray-700">
              <div className="flex items-start gap-2">
                <span className="text-purple-600 font-bold">1.</span>
                <p>ID Token의 Header에서 <code className="bg-gray-200 px-1 rounded">kid</code> 추출</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-purple-600 font-bold">2.</span>
                <p>JWKS의 keys 배열에서 같은 <code className="bg-gray-200 px-1 rounded">kid</code>를 가진 키 찾기</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-purple-600 font-bold">3.</span>
                <p>찾은 키의 <code className="bg-gray-200 px-1 rounded">n</code>과 <code className="bg-gray-200 px-1 rounded">e</code>로 RSA 공개키 생성</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-purple-600 font-bold">4.</span>
                <p>생성한 공개키로 ID Token의 서명 검증</p>
              </div>
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 p-3 rounded">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span className="text-sm font-semibold text-red-900">주의!</span>
            </div>
            <p className="text-xs text-gray-700">
              kid가 일치하는 키가 없으면? → 토큰이 위조되었거나, 키가 만료되었을 가능성
            </p>
          </div>
        </div>
      </div>

      {/* 캐싱 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <RefreshCw className="w-5 h-5 text-blue-600" />
          <h4 className="font-semibold text-blue-900">💾 JWKS 캐싱 전략</h4>
        </div>
        <div className="space-y-2 text-sm text-gray-700">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5" />
            <p>공개키는 자주 변하지 않으므로 캐싱 권장 (TTL: 1시간~24시간)</p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5" />
            <p>kid를 찾지 못하면 캐시 무효화 후 재요청</p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5" />
            <p>응답의 <code className="bg-gray-200 px-1 rounded">Cache-Control</code> 헤더 참고</p>
          </div>
        </div>
      </div>

      {/* 다음 단계 */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-300 rounded-lg p-4">
        <div className="flex items-start gap-2">
          <CheckCircle className="w-6 h-6 text-green-600 mt-0.5" />
          <div>
            <h4 className="font-semibold text-green-900 mb-1">✅ 공개키 획득 완료!</h4>
            <p className="text-sm text-gray-700">
              이제 14번 단계에서 이 공개키로 ID Token의 서명을 검증합니다!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

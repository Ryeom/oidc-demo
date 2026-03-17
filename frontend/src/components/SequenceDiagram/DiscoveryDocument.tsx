import { FileText, Globe, CheckCircle, Key, Link as LinkIcon, Shield } from 'lucide-react';

interface DiscoveryDocumentProps {
  data?: any;
  isRequest?: boolean;
}

export function DiscoveryDocument({ data, isRequest = false }: DiscoveryDocumentProps) {
  const issuer = data?.issuer || 'https://login.microsoftonline.com/3b59f0fc-32e1-4c16-b12d-e99f3f2077e2/v2.0';
  const jwksUri = data?.jwks_uri || 'https://login.microsoftonline.com/3b59f0fc-32e1-4c16-b12d-e99f3f2077e2/discovery/v2.0/keys';

  if (isRequest) {
    // 10번: Discovery Document 요청
    return (
      <div className="space-y-6">
        {/* 제목 */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Globe className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-bold text-blue-900">🌐 Discovery Document 요청</h3>
          </div>
          <p className="text-sm text-gray-700">
            IdP의 설정 정보를 자동으로 가져오기 위한 표준 엔드포인트에 요청합니다.
          </p>
        </div>

        {/* 왜 필요한가? */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="font-semibold text-yellow-900 mb-3">❓ Discovery Document가 왜 필요한가?</h4>
          <div className="space-y-3 text-sm">
            <div className="bg-white border border-yellow-200 p-3 rounded">
              <p className="font-semibold text-gray-900 mb-2">문제 상황: IdP마다 다른 설정</p>
              <div className="space-y-1 text-xs text-gray-700">
                <p>• Microsoft: <code className="bg-gray-200 px-1 rounded">/oauth2/v2.0/token</code></p>
                <p>• Google: <code className="bg-gray-200 px-1 rounded">/token</code></p>
                <p>• Kakao: <code className="bg-gray-200 px-1 rounded">/oauth/token</code></p>
                <p className="text-red-600 mt-2">→ IdP마다 URL이 제각각! 하드코딩하면 유지보수 지옥</p>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 p-3 rounded">
              <p className="font-semibold text-green-900 mb-2">✅ 해결책: 표준 Discovery 엔드포인트</p>
              <div className="space-y-1 text-xs text-gray-700">
                <p>• OIDC 표준: <code className="bg-green-100 px-1 rounded text-green-700">/.well-known/openid-configuration</code></p>
                <p>• 모든 OIDC 호환 IdP가 이 경로를 지원</p>
                <p>• 여기서 모든 설정 정보를 JSON으로 제공</p>
              </div>
            </div>
          </div>
        </div>

        {/* 표준화의 이점 */}
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <h4 className="font-semibold text-purple-900 mb-3">🎯 표준화의 이점</h4>
          <div className="space-y-2 text-sm text-gray-700">
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
              <div>
                <strong>자동 설정:</strong> IdP 변경 시에도 코드 수정 불필요
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
              <div>
                <strong>유지보수 간편:</strong> IdP가 엔드포인트를 변경해도 자동 반영
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
              <div>
                <strong>멀티 IdP 지원:</strong> Microsoft, Google, Kakao 등 모두 같은 방식으로 처리
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
              <div>
                <strong>표준 준수:</strong> OpenID Connect Discovery 1.0 스펙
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
                {issuer}/.well-known/openid-configuration
              </code>
            </div>
            <div className="text-xs text-gray-400 mt-2">
              💡 {'{issuer}'}/.well-known/openid-configuration 패턴 사용
            </div>
          </div>
        </div>

        {/* 캐싱 */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold text-blue-900 mb-2">💾 캐싱 전략</h4>
          <div className="space-y-1 text-sm text-gray-700">
            <p>• Discovery Document는 자주 변하지 않음 (보통 몇 달~몇 년)</p>
            <p>• 매번 요청하지 않고 메모리/디스크에 캐싱 권장</p>
            <p>• TTL: 24시간 정도 설정</p>
          </div>
        </div>
      </div>
    );
  }

  // 11번: Discovery Document 응답
  return (
    <div className="space-y-6">
      {/* 제목 */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <FileText className="w-5 h-5 text-green-600" />
          <h3 className="text-lg font-bold text-green-900">📄 Discovery Document 응답</h3>
        </div>
        <p className="text-sm text-gray-700">
          IdP가 제공하는 모든 설정 정보가 담긴 JSON 문서입니다.
        </p>
      </div>

      {/* 응답 내용 */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 mb-3">📦 응답에 포함된 주요 정보</h4>

        <div className="space-y-3">
          {/* issuer */}
          <div className="bg-blue-50 p-3 rounded border border-blue-200">
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-semibold text-gray-900">issuer</span>
            </div>
            <code className="text-xs text-blue-600 break-all block mb-1">{issuer}</code>
            <p className="text-xs text-gray-600">
              ✓ 토큰 발급자 - ID Token의 <code className="bg-gray-200 px-1 rounded">iss</code> 클레임과 일치해야 함
            </p>
          </div>

          {/* authorization_endpoint */}
          <div className="bg-purple-50 p-3 rounded border border-purple-200">
            <div className="flex items-center gap-2 mb-1">
              <LinkIcon className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-semibold text-gray-900">authorization_endpoint</span>
            </div>
            <code className="text-xs text-purple-600 break-all block mb-1">
              {issuer}/oauth2/v2.0/authorize
            </code>
            <p className="text-xs text-gray-600">
              ✓ 3번 단계에서 사용한 로그인 페이지 URL
            </p>
          </div>

          {/* token_endpoint */}
          <div className="bg-green-50 p-3 rounded border border-green-200">
            <div className="flex items-center gap-2 mb-1">
              <Key className="w-4 h-4 text-green-600" />
              <span className="text-sm font-semibold text-gray-900">token_endpoint</span>
            </div>
            <code className="text-xs text-green-600 break-all block mb-1">
              {issuer}/oauth2/v2.0/token
            </code>
            <p className="text-xs text-gray-600">
              ✓ 7번 단계에서 사용한 토큰 교환 URL
            </p>
          </div>

          {/* jwks_uri - 가장 중요! */}
          <div className="bg-yellow-50 p-3 rounded border-2 border-yellow-400">
            <div className="flex items-center gap-2 mb-1">
              <Key className="w-4 h-4 text-yellow-600" />
              <span className="text-sm font-semibold text-gray-900">jwks_uri ⭐ 중요!</span>
            </div>
            <code className="text-xs text-yellow-700 break-all block mb-1 font-bold">
              {jwksUri}
            </code>
            <p className="text-xs text-gray-600">
              ✓ <strong className="text-red-600">12번 단계에서 사용!</strong> 공개키 목록을 가져올 URL
            </p>
            <p className="text-xs text-gray-600 mt-1">
              ✓ ID Token 서명 검증에 필수적인 공개키가 여기 있음
            </p>
          </div>

          {/* 기타 정보들 */}
          <div className="bg-gray-50 p-3 rounded border border-gray-200">
            <p className="text-sm font-semibold text-gray-900 mb-2">기타 유용한 정보</p>
            <div className="space-y-1 text-xs text-gray-700">
              <p>• <strong>scopes_supported:</strong> 지원하는 권한 범위 목록</p>
              <p>• <strong>response_types_supported:</strong> 지원하는 응답 타입 (code, token 등)</p>
              <p>• <strong>grant_types_supported:</strong> 지원하는 인증 방식</p>
              <p>• <strong>code_challenge_methods_supported:</strong> PKCE 해시 방식 (S256, plain)</p>
              <p>• <strong>userinfo_endpoint:</strong> 사용자 정보 조회 URL</p>
            </div>
          </div>
        </div>
      </div>

      {/* jwks_uri 강조 */}
      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-400 rounded-lg p-4">
        <h4 className="font-semibold text-yellow-900 mb-3">⭐ jwks_uri가 가장 중요한 이유</h4>
        <div className="space-y-2 text-sm text-gray-700">
          <p>
            지금 우리가 받은 <strong className="text-green-700">ID Token</strong>은 누구나 위조할 수 있는 단순 JSON입니다.
          </p>
          <p>
            하지만 <strong className="text-blue-700">서명(Signature)</strong>이 있어서,
            IdP의 <strong className="text-purple-700">공개키</strong>로 검증하면 위조 여부를 알 수 있습니다.
          </p>
          <p className="text-red-600 font-semibold">
            → 그 공개키가 어디 있냐? 바로 <code className="bg-red-100 px-1 rounded">jwks_uri</code>!
          </p>
        </div>
      </div>

      {/* 다음 단계 */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-300 rounded-lg p-4">
        <div className="flex items-start gap-2">
          <CheckCircle className="w-6 h-6 text-green-600 mt-0.5" />
          <div>
            <h4 className="font-semibold text-green-900 mb-1">✅ Discovery 완료</h4>
            <p className="text-sm text-gray-700">
              jwks_uri를 확인했으니, 이제 12번 단계에서 공개키 목록을 가져옵니다!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

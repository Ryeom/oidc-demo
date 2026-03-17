import { CheckCircle, Cookie, Shield, ArrowRight, Home } from 'lucide-react';

interface SessionCompleteProps {
  data?: any;
}

export function SessionComplete({ data }: SessionCompleteProps) {
  return (
    <div className="space-y-6">
      {/* 제목 */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-300 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <CheckCircle className="w-6 h-6 text-green-600" />
          <h3 className="text-lg font-bold text-green-900">🎉 로그인 완료!</h3>
        </div>
        <p className="text-sm text-gray-700">
          모든 검증을 통과했습니다. 이제 사용자를 프론트엔드로 리다이렉트하고 세션을 생성합니다.
        </p>
      </div>

      {/* 지금까지의 여정 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 mb-3">🚀 지금까지의 여정</h4>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-gray-700">✅ 1-2단계: PKCE & State 준비</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-gray-700">✅ 3-4단계: 사용자 로그인 & 권한 동의</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-gray-700">✅ 6단계: State 검증 (CSRF 방지)</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-gray-700">✅ 8단계: PKCE 검증 (Code 탈취 방지)</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-gray-700">✅ 9단계: ID Token & Access Token 획득</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-gray-700">✅ 14단계: ID Token 서명 검증 (위조 방지)</span>
          </div>
        </div>
      </div>

      {/* 이제 할 일 */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 mb-4">📋 15번 단계에서 하는 일</h4>

        <div className="space-y-4">
          {/* 세션 생성 */}
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <div className="flex items-start gap-3 mb-2">
              <div className="bg-purple-600 text-white p-1.5 rounded font-bold text-sm">1</div>
              <div className="flex-1">
                <h5 className="font-semibold text-purple-900 mb-2">백엔드 세션 생성</h5>
              </div>
            </div>

            <div className="ml-9 space-y-3">
              <div className="bg-white p-3 rounded border border-purple-200">
                <p className="text-xs font-semibold text-gray-900 mb-2">세션에 저장할 정보</p>
                <div className="space-y-1 text-xs text-gray-700">
                  <p>• <strong>사용자 ID (sub):</strong> 고유 식별자</p>
                  <p>• <strong>이름, 이메일:</strong> 프로필 정보</p>
                  <p>• <strong>Access Token:</strong> API 호출용</p>
                  <p>• <strong>Refresh Token:</strong> 토큰 갱신용 (있다면)</p>
                  <p>• <strong>만료 시간:</strong> 세션 유효 기간</p>
                </div>
              </div>

              <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
                <div className="flex items-center gap-2 mb-1">
                  <Cookie className="w-4 h-4 text-yellow-600" />
                  <p className="text-xs font-semibold text-gray-900">세션 ID 쿠키 발급</p>
                </div>
                <code className="text-xs text-yellow-700 block">
                  Set-Cookie: session_id=xxx; HttpOnly; Secure; SameSite=Lax
                </code>
                <div className="space-y-1 text-xs text-gray-600 mt-2">
                  <p>• <strong>HttpOnly:</strong> JavaScript로 접근 불가 (XSS 방지)</p>
                  <p>• <strong>Secure:</strong> HTTPS에서만 전송</p>
                  <p>• <strong>SameSite=Lax:</strong> CSRF 추가 방어</p>
                </div>
              </div>
            </div>
          </div>

          {/* 프론트엔드로 리다이렉트 */}
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-start gap-3 mb-2">
              <div className="bg-green-600 text-white p-1.5 rounded font-bold text-sm">2</div>
              <div className="flex-1">
                <h5 className="font-semibold text-green-900 mb-2">프론트엔드로 리다이렉트</h5>
              </div>
            </div>

            <div className="ml-9 space-y-3">
              <div className="bg-white p-3 rounded border border-green-200">
                <p className="text-xs font-semibold text-gray-900 mb-2">302 Redirect</p>
                <code className="text-xs text-green-700 block">
                  Location: https://byb.com/login/callback
                </code>
                <p className="text-xs text-gray-600 mt-2">
                  ✓ 1-1 단계에서 검증했던 <code className="bg-gray-200 px-1 rounded">FE_CALLBACK</code> URL로 리다이렉트
                </p>
              </div>

              <div className="bg-blue-50 p-3 rounded border border-blue-200">
                <p className="text-xs font-semibold text-blue-900 mb-2">왜 리다이렉트하나?</p>
                <div className="space-y-1 text-xs text-gray-700">
                  <p>• 사용자를 원래 있던 프론트엔드 페이지로 돌려보냄</p>
                  <p>• 세션 쿠키는 자동으로 함께 전송됨</p>
                  <p>• 프론트엔드에서 로그인 상태 확인 가능</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 프론트엔드에서 할 일 */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-semibold text-yellow-900 mb-3">🌐 프론트엔드에서 할 일</h4>
        <div className="space-y-2 text-sm text-gray-700">
          <div className="flex items-start gap-2">
            <ArrowRight className="w-4 h-4 text-yellow-600 mt-0.5" />
            <p>
              <strong>1. 로그인 상태 확인:</strong> <code className="bg-gray-200 px-1 rounded">GET /api/me</code> 호출
            </p>
          </div>
          <div className="flex items-start gap-2">
            <ArrowRight className="w-4 h-4 text-yellow-600 mt-0.5" />
            <p>
              <strong>2. 사용자 정보 표시:</strong> 이름, 이메일, 프로필 사진 등
            </p>
          </div>
          <div className="flex items-start gap-2">
            <ArrowRight className="w-4 h-4 text-yellow-600 mt-0.5" />
            <p>
              <strong>3. API 호출:</strong> 세션 쿠키가 자동으로 전송되어 인증됨
            </p>
          </div>
        </div>
      </div>

      {/* 보안 요약 */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="w-5 h-5 text-purple-600" />
          <h4 className="font-semibold text-purple-900">🔐 전체 흐름의 보안 요소</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div className="bg-white p-3 rounded border border-purple-200">
            <p className="font-semibold text-gray-900 mb-1">CSRF 방지</p>
            <p className="text-xs text-gray-600">State 파라미터로 검증</p>
          </div>
          <div className="bg-white p-3 rounded border border-purple-200">
            <p className="font-semibold text-gray-900 mb-1">Code 탈취 방지</p>
            <p className="text-xs text-gray-600">PKCE로 검증</p>
          </div>
          <div className="bg-white p-3 rounded border border-purple-200">
            <p className="font-semibold text-gray-900 mb-1">토큰 위조 방지</p>
            <p className="text-xs text-gray-600">ID Token 서명 검증</p>
          </div>
          <div className="bg-white p-3 rounded border border-purple-200">
            <p className="font-semibold text-gray-900 mb-1">XSS 방지</p>
            <p className="text-xs text-gray-600">HttpOnly 쿠키 사용</p>
          </div>
        </div>
      </div>

      {/* 최종 완료 */}
      <div className="bg-gradient-to-r from-green-100 to-blue-100 border-2 border-green-400 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <Home className="w-8 h-8 text-green-600 mt-1" />
          <div>
            <h4 className="font-bold text-green-900 text-xl mb-2">🎊 OIDC 인증 완료!</h4>
            <div className="space-y-2 text-sm text-gray-700">
              <p>✅ 사용자가 안전하게 로그인되었습니다</p>
              <p>✅ 세션이 생성되어 로그인 상태가 유지됩니다</p>
              <p>✅ 프론트엔드에서 사용자 정보를 확인할 수 있습니다</p>
              <p>✅ Access Token으로 API를 호출할 수 있습니다</p>
              <p className="text-blue-700 font-semibold mt-3">
                → 사용자가 앱을 마음껏 사용할 수 있습니다! 🚀
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

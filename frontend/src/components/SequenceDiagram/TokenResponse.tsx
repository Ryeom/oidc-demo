import { Key, Award, RefreshCw, Clock, Shield, CheckCircle } from 'lucide-react';

interface TokenResponseProps {
  data?: any;
}

export function TokenResponse({ data }: TokenResponseProps) {
  const idToken = data?.id_token || 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsImtpZCI6Im5PbzNaRHJPRFhFSzFqS1doWHNsSFJfS1hFZyJ9...';
  const accessToken = data?.access_token || 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6Im5PbzNaRHJPRFhFSzFqS1doWHNsSFJfS1hFZyJ9...';
  const expiresIn = data?.expires_in || 3600;

  return (
    <div className="space-y-6">
      {/* 제목 */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <Award className="w-5 h-5 text-green-600" />
          <h3 className="text-lg font-bold text-green-900">🎁 토큰 발급 성공!</h3>
        </div>
        <p className="text-sm text-gray-700">
          PKCE 검증(8번)을 통과하여, IdP가 실제 사용 가능한 토큰들을 발급해줍니다.
        </p>
      </div>

      {/* 드디어 진짜 토큰 획득 */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-semibold text-yellow-900 mb-3">✨ 드디어 진짜 토큰을 획득했습니다!</h4>
        <div className="space-y-2 text-sm text-gray-700">
          <p>
            5번 단계에서 받은 <code className="bg-yellow-100 px-1 rounded text-yellow-700">Authorization Code</code>는
            일종의 <strong>"교환권"</strong>이었습니다.
          </p>
          <p>
            7번에서 교환권을 제출하고, 8번에서 PKCE 검증을 통과하여,
            이제 <strong className="text-green-700">진짜 토큰</strong>을 받았습니다!
          </p>
        </div>
      </div>

      {/* 받은 토큰들 */}
      <div className="space-y-4">
        <h4 className="font-semibold text-gray-900">📦 받은 토큰 상세 설명</h4>

        {/* ID Token */}
        <div className="bg-white border-2 border-blue-300 rounded-lg p-4 shadow-sm">
          <div className="flex items-start gap-3 mb-3">
            <div className="bg-blue-600 text-white p-2 rounded">
              <Key className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h5 className="font-bold text-blue-900 text-lg">ID Token (신원증명서)</h5>
              <p className="text-xs text-gray-600 mt-1">사용자가 누구인지 증명하는 토큰</p>
            </div>
          </div>

          <div className="space-y-3 ml-11">
            <div className="bg-blue-50 p-3 rounded border border-blue-200">
              <p className="text-xs text-gray-600 mb-1">토큰 값 (일부)</p>
              <code className="text-xs text-blue-600 break-all font-mono">{idToken.substring(0, 100)}...</code>
            </div>

            <div className="bg-gray-50 p-3 rounded border border-gray-200">
              <p className="text-xs font-semibold text-gray-700 mb-2">📄 형식: JWT (JSON Web Token)</p>
              <div className="space-y-1 text-xs text-gray-600">
                <p>• <strong>Header:</strong> 서명 알고리즘 정보 (RS256)</p>
                <p>• <strong>Payload:</strong> 사용자 정보 (이름, 이메일, sub, iss, aud, exp 등)</p>
                <p>• <strong>Signature:</strong> 위조 방지 서명 (IdP의 개인키로 서명)</p>
              </div>
            </div>

            <div className="bg-green-50 p-3 rounded border border-green-200">
              <p className="text-xs font-semibold text-green-900 mb-2">✅ 용도</p>
              <div className="space-y-1 text-xs text-gray-700">
                <p>• 사용자 이름, 이메일 등 프로필 정보 확인</p>
                <p>• 14번 단계에서 서명 검증 필요 (위조 확인)</p>
                <p>• 프론트엔드에 전달하여 사용자 정보 표시</p>
              </div>
            </div>
          </div>
        </div>

        {/* Access Token */}
        <div className="bg-white border-2 border-green-300 rounded-lg p-4 shadow-sm">
          <div className="flex items-start gap-3 mb-3">
            <div className="bg-green-600 text-white p-2 rounded">
              <Shield className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h5 className="font-bold text-green-900 text-lg">Access Token (권한증명서)</h5>
              <p className="text-xs text-gray-600 mt-1">API 호출 시 사용하는 권한 토큰</p>
            </div>
          </div>

          <div className="space-y-3 ml-11">
            <div className="bg-green-50 p-3 rounded border border-green-200">
              <p className="text-xs text-gray-600 mb-1">토큰 값 (일부)</p>
              <code className="text-xs text-green-600 break-all font-mono">{accessToken.substring(0, 100)}...</code>
            </div>

            <div className="bg-gray-50 p-3 rounded border border-gray-200">
              <p className="text-xs font-semibold text-gray-700 mb-2">⏱️ 유효 시간</p>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-600" />
                <span className="text-sm">
                  <code className="text-green-600 font-mono">{expiresIn}</code>초
                  <span className="text-gray-600 ml-1">({Math.floor(expiresIn / 60)}분)</span>
                </span>
              </div>
            </div>

            <div className="bg-blue-50 p-3 rounded border border-blue-200">
              <p className="text-xs font-semibold text-blue-900 mb-2">✅ 용도</p>
              <div className="space-y-1 text-xs text-gray-700">
                <p>• Microsoft Graph API 호출 시 Authorization 헤더에 포함</p>
                <p>• 예: <code className="bg-gray-200 px-1 rounded">Authorization: Bearer {'{access_token}'}</code></p>
                <p>• 사용자 대신 리소스에 접근할 권한 부여</p>
              </div>
            </div>
          </div>
        </div>

        {/* Refresh Token */}
        <div className="bg-white border-2 border-purple-300 rounded-lg p-4 shadow-sm">
          <div className="flex items-start gap-3 mb-3">
            <div className="bg-purple-600 text-white p-2 rounded">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h5 className="font-bold text-purple-900 text-lg">Refresh Token (선택 사항)</h5>
              <p className="text-xs text-gray-600 mt-1">Access Token 갱신용 토큰</p>
            </div>
          </div>

          <div className="space-y-3 ml-11">
            <div className="bg-purple-50 p-3 rounded border border-purple-200">
              <p className="text-xs text-gray-600 mb-1">발급 조건</p>
              <p className="text-xs text-gray-700">
                <code className="bg-purple-100 px-1 rounded text-purple-700">offline_access</code> scope를 요청한 경우에만 발급
              </p>
            </div>

            <div className="bg-gray-50 p-3 rounded border border-gray-200">
              <p className="text-xs font-semibold text-gray-700 mb-2">🔄 용도</p>
              <div className="space-y-1 text-xs text-gray-700">
                <p>• Access Token 만료 시 새로운 Access Token 발급 요청</p>
                <p>• 사용자가 다시 로그인하지 않아도 됨</p>
                <p>• 유효 기간이 매우 길음 (보통 수일 ~ 수개월)</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 다음 단계 */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-semibold text-yellow-900 mb-3">⚠️ 중요: 토큰 검증 필요!</h4>
        <div className="space-y-2 text-sm text-gray-700">
          <p>
            토큰을 받았다고 끝이 아닙니다! <strong className="text-red-600">ID Token 검증</strong>이 필수입니다.
          </p>
          <div className="bg-white p-3 rounded border border-yellow-300 text-xs">
            <p className="font-semibold mb-1">검증하지 않으면 발생할 수 있는 문제:</p>
            <p>• 공격자가 위조한 토큰을 사용할 수 있음</p>
            <p>• 다른 앱을 위한 토큰을 잘못 받아들일 수 있음</p>
            <p>• 만료된 토큰을 계속 사용할 수 있음</p>
          </div>
          <p className="text-blue-700 font-semibold">
            → 10~14번 단계에서 ID Token을 철저히 검증합니다!
          </p>
        </div>
      </div>

      {/* 최종 정리 */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-300 rounded-lg p-4">
        <div className="flex items-start gap-2">
          <CheckCircle className="w-6 h-6 text-green-600 mt-0.5" />
          <div>
            <h4 className="font-semibold text-green-900 mb-2">✅ 토큰 획득 완료!</h4>
            <div className="space-y-1 text-sm text-gray-700">
              <p>✓ <strong>ID Token:</strong> 사용자 신원 정보 포함 (이름, 이메일 등)</p>
              <p>✓ <strong>Access Token:</strong> API 호출 권한 부여</p>
              <p>✓ <strong>Refresh Token:</strong> 장기간 사용 가능 (선택)</p>
              <p className="text-blue-700 font-semibold mt-2">
                → 다음: 10~14번 단계에서 토큰 검증 후 사용
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

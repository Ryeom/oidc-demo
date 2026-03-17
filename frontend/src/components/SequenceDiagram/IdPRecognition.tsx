import { CheckCircle, Shield, Link, Key } from 'lucide-react';

interface IdPRecognitionProps {
  data?: any;
}

export function IdPRecognition({ data }: IdPRecognitionProps) {
  const clientId = data?.client_id || '8efaeca6-6ef4-4c3b-8208-e0a386f9ce45';
  const redirectUri = data?.redirect_uri || 'http://localhost:8080/api/callback';
  const state = data?.state || 'abc123def456';
  const codeChallenge = data?.code_challenge || 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM';
  const nonce = data?.nonce || 'xyz789uvw123';

  return (
    <div className="space-y-6">
      {/* 제목 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-bold text-blue-900">IdP 요청 검증 및 세션 생성</h3>
        </div>
        <p className="text-sm text-gray-700">
          IdP가 받은 인증 요청을 검증하고, 로그인 후 사용할 정보를 임시 세션에 저장합니다.
        </p>
      </div>

      {/* 1. client_id 검증 */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-start gap-3 mb-3">
          <div className="bg-blue-100 p-1.5 rounded font-semibold text-blue-700 text-sm">1</div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">client_id 검증</h4>
          </div>
        </div>
        <div className="ml-9 space-y-2">
          <div className="bg-gray-50 p-3 rounded border border-gray-200">
            <p className="text-xs text-gray-600 mb-1">받은 client_id</p>
            <code className="text-xs text-blue-600 break-all">{clientId}</code>
          </div>
          <div className="bg-green-50 p-3 rounded border border-green-200">
            <p className="text-xs text-gray-600 mb-1">등록된 애플리케이션</p>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-sm font-semibold text-green-700">등록된 우리 앱 이름</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-green-600">
            <CheckCircle className="w-4 h-4" />
            <span>✅ 등록된 애플리케이션</span>
          </div>
        </div>
      </div>

      {/* 2. redirect_uri 검증 */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-start gap-3 mb-3">
          <div className="bg-blue-100 p-1.5 rounded font-semibold text-blue-700 text-sm">2</div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">redirect_uri 검증</h4>
          </div>
        </div>
        <div className="ml-9 space-y-2">
          <div className="bg-gray-50 p-3 rounded border border-gray-200">
            <p className="text-xs text-gray-600 mb-1">요청된 redirect_uri</p>
            <code className="text-xs text-purple-600 break-all">{redirectUri}</code>
          </div>
          <div className="bg-blue-50 p-3 rounded border border-blue-200">
            <p className="text-xs text-gray-600 mb-1">등록된 허용 URI 목록</p>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <Link className="w-3 h-3 text-blue-600" />
                <code className="text-blue-600">http://localhost:8080/api/callback</code>
              </div>
              <div className="flex items-center gap-2">
                <Link className="w-3 h-3 text-blue-600" />
                <code className="text-blue-600">https://byb.com/api/callback</code>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-green-600">
            <CheckCircle className="w-4 h-4" />
            <span>✅ 허용된 URI</span>
          </div>
        </div>
      </div>

      {/* 3. 세션에 임시 저장 */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-start gap-3 mb-3">
          <div className="bg-blue-100 p-1.5 rounded font-semibold text-blue-700 text-sm">3</div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">세션에 임시 저장</h4>
            <p className="text-xs text-gray-600">
              인증 완료 후 callback에 그대로 전달할 값들을 세션에 보관
            </p>
          </div>
        </div>
        <div className="ml-9 space-y-2">
          <div className="bg-purple-50 p-3 rounded border border-purple-200">
            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <Key className="w-3 h-3 text-purple-600 mt-0.5" />
                <div className="flex-1">
                  <span className="text-gray-700 font-semibold">state:</span>
                  <code className="ml-2 text-purple-600">{state}</code>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Key className="w-3 h-3 text-purple-600 mt-0.5" />
                <div className="flex-1">
                  <span className="text-gray-700 font-semibold">code_challenge:</span>
                  <code className="ml-2 text-purple-600 break-all">{codeChallenge}</code>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Key className="w-3 h-3 text-purple-600 mt-0.5" />
                <div className="flex-1">
                  <span className="text-gray-700 font-semibold">nonce:</span>
                  <code className="ml-2 text-purple-600">{nonce}</code>
                </div>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 italic">
            💾 이 값들은 사용자가 로그인을 완료한 후, authorization code와 함께 callback URL로 리다이렉트할 때 사용됩니다.
          </p>
        </div>
      </div>

      {/* 4. 권한 범위 확인 */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-start gap-3 mb-3">
          <div className="bg-blue-100 p-1.5 rounded font-semibold text-blue-700 text-sm">4</div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">권한 범위 확인</h4>
          </div>
        </div>
        <div className="ml-9 space-y-2">
          <div className="bg-gray-50 p-3 rounded border border-gray-200">
            <p className="text-xs text-gray-600 mb-1">요청된 scope</p>
            <code className="text-xs text-blue-600">openid profile email</code>
          </div>
          <div className="bg-blue-50 p-3 rounded border border-blue-200">
            <p className="text-xs text-gray-600 mb-1">허용된 scopes</p>
            <div className="flex flex-wrap gap-2 mt-1">
              <span className="bg-white px-2 py-1 rounded text-xs border border-blue-300 text-blue-700">openid</span>
              <span className="bg-white px-2 py-1 rounded text-xs border border-blue-300 text-blue-700">profile</span>
              <span className="bg-white px-2 py-1 rounded text-xs border border-blue-300 text-blue-700">email</span>
              <span className="bg-white px-2 py-1 rounded text-xs border border-blue-300 text-blue-700">offline_access</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-green-600">
            <CheckCircle className="w-4 h-4" />
            <span>✅ 모든 권한 허용됨</span>
          </div>
        </div>
      </div>

      {/* 최종 결과 */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-300 rounded-lg p-4">
        <div className="flex items-center gap-2">
          <CheckCircle className="w-6 h-6 text-green-600" />
          <div>
            <h4 className="font-semibold text-green-900">✅ 검증 완료</h4>
            <p className="text-sm text-gray-700 mt-1">
              다음 단계: 사용자에게 맞춤형 로그인 페이지 제공 (3-2)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SetupTab() {
  return (
    <div className="h-full overflow-auto p-8 bg-gray-50">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Client 등록 가이드</h1>
          <p className="text-gray-600">각 IdP에서 OAuth 2.0 / OIDC 애플리케이션을 등록하는 방법을 안내합니다</p>
        </div>

        {/* Client Registration 개념 */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Client Registration이란?</h2>

          <p className="text-gray-700 mb-4">
            OAuth 2.0 / OIDC를 사용하려면 먼저 IdP(Identity Provider)에 애플리케이션을 등록해야 합니다.
            등록 과정에서 다음과 같은 정보를 받게 됩니다:
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Client ID (클라이언트 ID)</h3>
              <p className="text-sm text-gray-600">애플리케이션을 식별하는 공개 식별자입니다. 공개되어도 무방합니다.</p>
              <code className="block mt-2 text-xs bg-white p-2 rounded border">
                예: a1b2c3d4-e5f6-7890-abcd-ef1234567890
              </code>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Client Secret (클라이언트 시크릿)</h3>
              <p className="text-sm text-gray-600">
                애플리케이션을 인증하기 위한 비밀 키입니다. <strong className="text-red-600">절대 공개해서는 안 됩니다!</strong>
              </p>
              <code className="block mt-2 text-xs bg-white p-2 rounded border">
                예: XyZ123abc...def456 (서버 환경변수에 저장)
              </code>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Redirect URI (리다이렉트 URI)</h3>
              <p className="text-sm text-gray-600">
                인증 완료 후 사용자를 다시 보낼 URL입니다. 보안을 위해 사전에 등록된 URL만 허용됩니다.
              </p>
              <code className="block mt-2 text-xs bg-white p-2 rounded border">
                예: http://localhost:8080/callback/microsoft
              </code>
            </div>
          </div>
        </section>

        {/* Microsoft Entra ID (Azure AD) */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-500 rounded flex items-center justify-center text-white font-bold">
              M
            </div>
            <h2 className="text-xl font-bold text-gray-900">Microsoft Entra ID 등록</h2>
          </div>

          <ol className="space-y-4 text-sm text-gray-700">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-semibold">1</span>
              <div>
                <strong>Azure Portal 접속</strong>
                <p className="text-gray-600 mt-1">
                  <a href="https://portal.azure.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    https://portal.azure.com
                  </a> 에 접속하여 로그인합니다.
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-semibold">2</span>
              <div>
                <strong>앱 등록 메뉴로 이동</strong>
                <p className="text-gray-600 mt-1">
                  "Microsoft Entra ID" → "앱 등록" → "새 등록" 클릭
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-semibold">3</span>
              <div>
                <strong>애플리케이션 정보 입력</strong>
                <ul className="text-gray-600 mt-1 ml-4 space-y-1">
                  <li>• 이름: 예) "OIDC Demo App"</li>
                  <li>• 지원되는 계정 유형: "모든 조직 디렉터리의 계정" 선택</li>
                  <li>• 리디렉션 URI: "웹" 선택 → <code className="bg-gray-100 px-1">http://localhost:8080/callback/microsoft</code></li>
                </ul>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-semibold">4</span>
              <div>
                <strong>Client ID 복사</strong>
                <p className="text-gray-600 mt-1">
                  앱 등록 후 "개요" 페이지에서 "애플리케이션(클라이언트) ID" 값을 복사합니다.
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-semibold">5</span>
              <div>
                <strong>Client Secret 생성</strong>
                <p className="text-gray-600 mt-1">
                  "인증서 및 암호" → "새 클라이언트 암호" → 설명 입력 → "추가" 클릭
                  <br />
                  <strong className="text-red-600">⚠️ 생성 직후 값을 바로 복사하세요! (다시 볼 수 없습니다)</strong>
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-semibold">6</span>
              <div>
                <strong>API 권한 설정</strong>
                <p className="text-gray-600 mt-1">
                  "API 권한" → "권한 추가" → "Microsoft Graph" 선택
                  <br />
                  위임된 권한: <code className="bg-gray-100 px-1">openid</code>, <code className="bg-gray-100 px-1">profile</code>, <code className="bg-gray-100 px-1">email</code>
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-semibold">7</span>
              <div>
                <strong>환경 변수 설정</strong>
                <div className="bg-gray-900 text-gray-100 p-3 rounded mt-2 font-mono text-xs overflow-x-auto">
                  <pre>{`MICROSOFT_CLIENT_ID=your-client-id
MICROSOFT_CLIENT_SECRET=your-client-secret
MICROSOFT_REDIRECT_URL=http://localhost:8080/callback/microsoft
MICROSOFT_TENANT_ID=common  # 또는 특정 테넌트 ID`}</pre>
                </div>
              </div>
            </li>
          </ol>
        </section>

        {/* Google Cloud */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-red-500 rounded flex items-center justify-center text-white font-bold">
              G
            </div>
            <h2 className="text-xl font-bold text-gray-900">Google Cloud 등록</h2>
          </div>

          <ol className="space-y-4 text-sm text-gray-700">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-red-100 text-red-700 rounded-full flex items-center justify-center font-semibold">1</span>
              <div>
                <strong>Google Cloud Console 접속</strong>
                <p className="text-gray-600 mt-1">
                  <a href="https://console.cloud.google.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    https://console.cloud.google.com
                  </a> 접속 후 프로젝트 생성
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-red-100 text-red-700 rounded-full flex items-center justify-center font-semibold">2</span>
              <div>
                <strong>OAuth 동의 화면 구성</strong>
                <p className="text-gray-600 mt-1">
                  "API 및 서비스" → "OAuth 동의 화면" → 사용자 유형 선택 (외부)
                  <br />
                  앱 이름, 지원 이메일, 개발자 연락처 정보 입력
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-red-100 text-red-700 rounded-full flex items-center justify-center font-semibold">3</span>
              <div>
                <strong>사용자 인증 정보 생성</strong>
                <p className="text-gray-600 mt-1">
                  "사용자 인증 정보" → "사용자 인증 정보 만들기" → "OAuth 클라이언트 ID"
                  <br />
                  애플리케이션 유형: "웹 애플리케이션"
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-red-100 text-red-700 rounded-full flex items-center justify-center font-semibold">4</span>
              <div>
                <strong>승인된 리디렉션 URI 추가</strong>
                <div className="bg-gray-100 p-2 rounded mt-2 font-mono text-xs">
                  http://localhost:8080/callback/google
                </div>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-red-100 text-red-700 rounded-full flex items-center justify-center font-semibold">5</span>
              <div>
                <strong>환경 변수 설정</strong>
                <div className="bg-gray-900 text-gray-100 p-3 rounded mt-2 font-mono text-xs overflow-x-auto">
                  <pre>{`GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URL=http://localhost:8080/callback/google`}</pre>
                </div>
              </div>
            </li>
          </ol>
        </section>

        {/* Kakao */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-yellow-400 rounded flex items-center justify-center text-gray-900 font-bold">
              K
            </div>
            <h2 className="text-xl font-bold text-gray-900">Kakao Developers 등록</h2>
          </div>

          <ol className="space-y-4 text-sm text-gray-700">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-yellow-100 text-yellow-700 rounded-full flex items-center justify-center font-semibold">1</span>
              <div>
                <strong>Kakao Developers 접속</strong>
                <p className="text-gray-600 mt-1">
                  <a href="https://developers.kakao.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    https://developers.kakao.com
                  </a> 접속 후 로그인
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-yellow-100 text-yellow-700 rounded-full flex items-center justify-center font-semibold">2</span>
              <div>
                <strong>애플리케이션 추가</strong>
                <p className="text-gray-600 mt-1">
                  "내 애플리케이션" → "애플리케이션 추가하기" → 앱 이름 입력
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-yellow-100 text-yellow-700 rounded-full flex items-center justify-center font-semibold">3</span>
              <div>
                <strong>플랫폼 설정</strong>
                <p className="text-gray-600 mt-1">
                  "플랫폼" → "Web" 추가 → 사이트 도메인: <code className="bg-gray-100 px-1">http://localhost:8080</code>
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-yellow-100 text-yellow-700 rounded-full flex items-center justify-center font-semibold">4</span>
              <div>
                <strong>Redirect URI 설정</strong>
                <p className="text-gray-600 mt-1">
                  "카카오 로그인" → "활성화 설정" → ON
                  <br />
                  "Redirect URI" → <code className="bg-gray-100 px-1">http://localhost:8080/callback/kakao</code> 등록
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-yellow-100 text-yellow-700 rounded-full flex items-center justify-center font-semibold">5</span>
              <div>
                <strong>동의 항목 설정</strong>
                <p className="text-gray-600 mt-1">
                  "카카오 로그인" → "동의 항목" → 필요한 정보 선택 (프로필 정보, 이메일 등)
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-yellow-100 text-yellow-700 rounded-full flex items-center justify-center font-semibold">6</span>
              <div>
                <strong>환경 변수 설정</strong>
                <div className="bg-gray-900 text-gray-100 p-3 rounded mt-2 font-mono text-xs overflow-x-auto">
                  <pre>{`KAKAO_CLIENT_ID=your-rest-api-key
KAKAO_CLIENT_SECRET=your-client-secret  # 선택사항
KAKAO_REDIRECT_URL=http://localhost:8080/callback/kakao`}</pre>
                </div>
              </div>
            </li>
          </ol>
        </section>

        {/* 보안 권장사항 */}
        <section className="bg-amber-50 border border-amber-200 rounded-lg p-6">
          <h2 className="text-xl font-bold text-amber-900 mb-4">🔒 보안 권장사항</h2>

          <ul className="space-y-2 text-sm text-amber-900">
            <li className="flex items-start gap-2">
              <span className="text-amber-600 mt-1">▸</span>
              <span><strong>Client Secret은 절대 클라이언트 측(브라우저)에 노출하지 마세요</strong></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-600 mt-1">▸</span>
              <span>환경 변수나 비밀 관리 시스템(AWS Secrets Manager 등)을 사용하세요</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-600 mt-1">▸</span>
              <span>프로덕션 환경에서는 반드시 HTTPS를 사용하세요</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-600 mt-1">▸</span>
              <span>Redirect URI는 가능한 한 구체적으로 지정하세요 (와일드카드 사용 지양)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-600 mt-1">▸</span>
              <span>최소 권한 원칙: 필요한 scope만 요청하세요</span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}

export function ConceptsTab() {
  return (
    <div className="h-full overflow-auto p-8 bg-gray-50">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">OAuth 2.0 / OpenID Connect 개념</h1>
          <p className="text-gray-600">인증과 인가의 기본 개념과 주요 용어를 이해합니다</p>
        </div>

        {/* OAuth 2.0의 4가지 역할 */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">OAuth 2.0의 4가지 역할 (Roles)</h2>

          <div className="space-y-6">
            {/* Role 1: Resource Owner */}
            <div className="border-l-4 border-blue-500 pl-4">
              <h3 className="font-semibold text-lg text-gray-900 mb-2">
                1️⃣ Resource Owner (리소스 소유자)
              </h3>
              <p className="text-gray-700 mb-2">
                <strong>누구:</strong> 데이터의 주인 (사용자)
              </p>
              <p className="text-gray-600 mb-2">
                보호된 리소스에 대한 접근 권한을 부여할 수 있는 주체입니다. 일반적으로 최종 사용자를 의미합니다.
              </p>
              <div className="bg-blue-50 p-3 rounded mt-2">
                <p className="text-sm text-gray-700">
                  <strong>이 데모에서:</strong> 브라우저를 사용하는 <span className="font-mono bg-blue-100 px-1">당신</span> (Microsoft/Google 계정 소유자)
                </p>
              </div>
            </div>

            {/* Role 2: Resource Server */}
            <div className="border-l-4 border-green-500 pl-4">
              <h3 className="font-semibold text-lg text-gray-900 mb-2">
                2️⃣ Resource Server (리소스 서버)
              </h3>
              <p className="text-gray-700 mb-2">
                <strong>무엇:</strong> 보호된 리소스가 저장된 서버
              </p>
              <p className="text-gray-600 mb-2">
                액세스 토큰을 사용하여 보호된 리소스 요청을 수락하고 응답할 수 있는 서버입니다.
              </p>
              <div className="bg-green-50 p-3 rounded mt-2">
                <p className="text-sm text-gray-700">
                  <strong>예시:</strong> Microsoft Graph API, Google Drive API, 사용자 프로필 엔드포인트
                </p>
              </div>
            </div>

            {/* Role 3: Authorization Server */}
            <div className="border-l-4 border-purple-500 pl-4">
              <h3 className="font-semibold text-lg text-gray-900 mb-2">
                3️⃣ Authorization Server (인증 서버)
              </h3>
              <p className="text-gray-700 mb-2">
                <strong>무엇:</strong> 사용자를 인증하고 액세스 토큰을 발급하는 서버
              </p>
              <p className="text-gray-600 mb-2">
                Resource Owner를 성공적으로 인증하고 권한을 얻은 후, Client에게 액세스 토큰을 발급합니다.
              </p>
              <div className="bg-purple-50 p-3 rounded mt-2">
                <p className="text-sm text-gray-700">
                  <strong>이 데모에서:</strong> <span className="font-mono bg-purple-100 px-1">IdP (Identity Provider)</span>
                  <br />
                  Microsoft Entra ID, Google OAuth, Kakao Auth 등
                </p>
              </div>
            </div>

            {/* Role 4: Client */}
            <div className="border-l-4 border-orange-500 pl-4">
              <h3 className="font-semibold text-lg text-gray-900 mb-2">
                4️⃣ Client (클라이언트)
              </h3>
              <p className="text-gray-700 mb-2">
                <strong>무엇:</strong> Resource Owner를 대신하여 보호된 리소스를 요청하는 애플리케이션
              </p>
              <p className="text-gray-600 mb-2">
                사용자의 권한 부여를 받아 보호된 리소스에 접근하려는 제3의 애플리케이션입니다.
              </p>
              <div className="bg-orange-50 p-3 rounded mt-2">
                <p className="text-sm text-gray-700">
                  <strong>이 데모에서:</strong> <span className="font-mono bg-orange-100 px-1">Backend (RP - Relying Party)</span>
                  <br />
                  이 OIDC 데모 애플리케이션
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 역할 간 관계도 */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">역할 간 상호작용</h2>

          <div className="bg-gray-50 p-6 rounded-lg font-mono text-sm">
            <pre className="text-gray-700 leading-relaxed">
{`┌─────────────────────┐
│  Resource Owner     │  ← 사용자 (브라우저)
│  (브라우저/사용자)   │
└──────────┬──────────┘
           │ 1. 로그인 요청
           │ 4. 인증 & 동의
           ▼
┌─────────────────────┐
│ Authorization Server│  ← IdP (Microsoft/Google)
│    (IdP)            │
└──────────┬──────────┘
           │ 2. 인증 페이지 제공
           │ 5. Authorization Code 발급
           │ 7. Access Token 발급
           ▼
┌─────────────────────┐
│      Client         │  ← 이 데모 애플리케이션
│    (Backend/RP)     │
└──────────┬──────────┘
           │ 8. 토큰으로 사용자 정보 요청
           ▼
┌─────────────────────┐
│  Resource Server    │  ← API 서버
│  (Graph API 등)     │
└─────────────────────┘`}
            </pre>
          </div>
        </section>

        {/* OAuth vs OIDC */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">OAuth 2.0 vs OpenID Connect (OIDC)</h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-3">OAuth 2.0</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">▸</span>
                  <span><strong>목적:</strong> 인가 (Authorization)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">▸</span>
                  <span><strong>기능:</strong> 제3자 앱이 사용자 리소스에 접근할 수 있도록 권한 부여</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">▸</span>
                  <span><strong>토큰:</strong> Access Token (리소스 접근용)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">▸</span>
                  <span><strong>예시:</strong> "이 앱이 내 구글 드라이브에 접근하도록 허용"</span>
                </li>
              </ul>
            </div>

            <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
              <h3 className="font-semibold text-blue-900 mb-3">OpenID Connect (OIDC)</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">▸</span>
                  <span><strong>목적:</strong> 인증 (Authentication) + 인가</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">▸</span>
                  <span><strong>기능:</strong> OAuth 2.0 위에 구축된 신원 확인 레이어</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">▸</span>
                  <span><strong>토큰:</strong> ID Token (신원 정보) + Access Token</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">▸</span>
                  <span><strong>예시:</strong> "Microsoft 계정으로 로그인"</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-gray-700">
              <strong>💡 핵심:</strong> OIDC = OAuth 2.0 + 신원 확인 기능
              <br />
              이 데모는 <strong>OIDC</strong>를 사용하여 사용자를 인증하고 프로필 정보를 가져옵니다.
            </p>
          </div>
        </section>

        {/* 주요 용어 */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">주요 용어</h2>

          <dl className="space-y-4">
            <div className="border-b border-gray-200 pb-3">
              <dt className="font-semibold text-gray-900 mb-1">Authorization Code</dt>
              <dd className="text-sm text-gray-600">
                사용자가 인증 후 Client에게 전달되는 일회용 코드. 이 코드를 Access Token으로 교환합니다.
              </dd>
            </div>

            <div className="border-b border-gray-200 pb-3">
              <dt className="font-semibold text-gray-900 mb-1">Access Token</dt>
              <dd className="text-sm text-gray-600">
                보호된 리소스에 접근하기 위한 자격 증명. 일반적으로 단기간 유효합니다.
              </dd>
            </div>

            <div className="border-b border-gray-200 pb-3">
              <dt className="font-semibold text-gray-900 mb-1">ID Token (OIDC)</dt>
              <dd className="text-sm text-gray-600">
                사용자의 신원 정보를 담고 있는 JWT (JSON Web Token). 사용자가 누구인지 확인하는 데 사용됩니다.
              </dd>
            </div>

            <div className="border-b border-gray-200 pb-3">
              <dt className="font-semibold text-gray-900 mb-1">Refresh Token</dt>
              <dd className="text-sm text-gray-600">
                Access Token이 만료되었을 때 새로운 Access Token을 발급받기 위한 장기 토큰입니다.
              </dd>
            </div>

            <div className="border-b border-gray-200 pb-3">
              <dt className="font-semibold text-gray-900 mb-1">Redirect URI</dt>
              <dd className="text-sm text-gray-600">
                인증 완료 후 사용자를 다시 보낼 Client의 URL. 보안을 위해 사전에 등록되어야 합니다.
              </dd>
            </div>

            <div className="border-b border-gray-200 pb-3">
              <dt className="font-semibold text-gray-900 mb-1">Scope</dt>
              <dd className="text-sm text-gray-600">
                Client가 요청하는 권한의 범위. 예: "profile", "email", "openid"
              </dd>
            </div>

            <div>
              <dt className="font-semibold text-gray-900 mb-1">State</dt>
              <dd className="text-sm text-gray-600">
                CSRF 공격을 방지하기 위한 랜덤 문자열. 요청 시 보낸 값과 응답에서 받은 값이 일치해야 합니다.
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}

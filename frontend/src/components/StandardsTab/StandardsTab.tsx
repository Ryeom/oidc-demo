export function StandardsTab() {
  return (
    <div className="h-full overflow-auto p-8 bg-gray-50">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">OIDC가 표준화한 것들</h1>
          <p className="text-gray-600">OpenID Connect는 OAuth 2.0 위에 인증 레이어를 추가하며 다양한 요소를 표준화했습니다</p>
        </div>

        {/* 왜 표준화가 필요했나 */}
        <section className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">왜 표준화가 필요했나?</h2>

          <div className="space-y-4">
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h3 className="font-semibold text-red-700 mb-2">문제 1: OAuth 2.0은 인증이 아니다</h3>
              <p className="text-sm text-gray-700">
                OAuth 2.0은 <strong>인가(Authorization)</strong> 프레임워크입니다.
                "이 앱이 내 데이터에 접근할 수 있다"는 것이지, "이 사람이 누구다"를 증명하지는 않습니다.
              </p>
              <div className="mt-2 p-3 bg-gray-50 rounded text-xs font-mono">
                Access Token ≠ 신원 증명
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h3 className="font-semibold text-red-700 mb-2">문제 2: 제공자마다 다른 구현</h3>
              <p className="text-sm text-gray-700 mb-2">
                OAuth 2.0만으로는 사용자 정보를 가져오는 방법이 정해지지 않았습니다.
              </p>
              <div className="space-y-1 text-xs">
                <div className="flex items-start gap-2">
                  <span className="text-red-500">✗</span>
                  <span className="text-gray-600">Google: <span className="font-mono">GET /userinfo</span></span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-red-500">✗</span>
                  <span className="text-gray-600">Microsoft: <span className="font-mono">GET /me</span></span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-red-500">✗</span>
                  <span className="text-gray-600">Facebook: <span className="font-mono">GET /v2.0/me</span></span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-red-500">✗</span>
                  <span className="text-gray-600">응답 구조도 모두 다름</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h3 className="font-semibold text-red-700 mb-2">문제 3: 보안 모범 사례가 없음</h3>
              <p className="text-sm text-gray-700">
                토큰을 어떻게 검증할지, 어떤 클레임이 필수인지 등 보안에 중요한 부분이 명확하지 않았습니다.
              </p>
            </div>
          </div>
        </section>

        {/* OIDC의 해결책 */}
        <section className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-2">OIDC의 해결책</h2>
          <p className="text-sm text-gray-600 mb-4">
            OpenID Connect는 이러한 문제들을 해결하기 위해 다음을 표준화했습니다
          </p>

          <div className="grid gap-3">
            <div className="flex items-start gap-3 bg-white p-3 rounded-lg border border-green-200">
              <span className="text-green-600 text-xl">✓</span>
              <div>
                <span className="font-semibold text-gray-900">ID Token (JWT)</span>
                <span className="text-sm text-gray-600 block">신원 정보를 담은 표준 토큰</span>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-white p-3 rounded-lg border border-green-200">
              <span className="text-green-600 text-xl">✓</span>
              <div>
                <span className="font-semibold text-gray-900">표준 클레임</span>
                <span className="text-sm text-gray-600 block">name, email, picture 등</span>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-white p-3 rounded-lg border border-green-200">
              <span className="text-green-600 text-xl">✓</span>
              <div>
                <span className="font-semibold text-gray-900">Discovery Document</span>
                <span className="text-sm text-gray-600 block">엔드포인트 자동 검색</span>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-white p-3 rounded-lg border border-green-200">
              <span className="text-green-600 text-xl">✓</span>
              <div>
                <span className="font-semibold text-gray-900">UserInfo 엔드포인트</span>
                <span className="text-sm text-gray-600 block">표준화된 사용자 정보 조회</span>
              </div>
            </div>
          </div>
        </section>

        {/* 1. ID Token 표준화 */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">1. ID Token (JWT) 표준화</h2>

          <p className="text-gray-700 mb-4">
            OIDC의 핵심은 <strong>ID Token</strong>입니다. 사용자의 신원을 증명하는 JWT(JSON Web Token)입니다.
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <h3 className="font-semibold text-blue-900 mb-2">필수 클레임 (Claims)</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <code className="bg-blue-100 px-2 py-0.5 rounded font-mono text-xs min-w-[80px]">iss</code>
                <span className="text-gray-700">Issuer - 토큰 발급자 (예: https://login.microsoftonline.com/...)</span>
              </div>
              <div className="flex items-start gap-2">
                <code className="bg-blue-100 px-2 py-0.5 rounded font-mono text-xs min-w-[80px]">sub</code>
                <span className="text-gray-700">Subject - 사용자 고유 식별자</span>
              </div>
              <div className="flex items-start gap-2">
                <code className="bg-blue-100 px-2 py-0.5 rounded font-mono text-xs min-w-[80px]">aud</code>
                <span className="text-gray-700">Audience - 토큰을 사용할 대상 (Client ID)</span>
              </div>
              <div className="flex items-start gap-2">
                <code className="bg-blue-100 px-2 py-0.5 rounded font-mono text-xs min-w-[80px]">exp</code>
                <span className="text-gray-700">Expiration - 만료 시간 (Unix timestamp)</span>
              </div>
              <div className="flex items-start gap-2">
                <code className="bg-blue-100 px-2 py-0.5 rounded font-mono text-xs min-w-[80px]">iat</code>
                <span className="text-gray-700">Issued At - 발급 시간</span>
              </div>
            </div>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h3 className="font-semibold text-purple-900 mb-2">선택적 클레임 (자주 사용)</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <code className="bg-purple-100 px-2 py-0.5 rounded font-mono text-xs min-w-[80px]">nonce</code>
                <span className="text-gray-700">리플레이 공격 방지용 일회성 값</span>
              </div>
              <div className="flex items-start gap-2">
                <code className="bg-purple-100 px-2 py-0.5 rounded font-mono text-xs min-w-[80px]">at_hash</code>
                <span className="text-gray-700">Access Token 해시 (무결성 검증)</span>
              </div>
              <div className="flex items-start gap-2">
                <code className="bg-purple-100 px-2 py-0.5 rounded font-mono text-xs min-w-[80px]">name</code>
                <span className="text-gray-700">사용자 이름</span>
              </div>
              <div className="flex items-start gap-2">
                <code className="bg-purple-100 px-2 py-0.5 rounded font-mono text-xs min-w-[80px]">email</code>
                <span className="text-gray-700">이메일 주소</span>
              </div>
              <div className="flex items-start gap-2">
                <code className="bg-purple-100 px-2 py-0.5 rounded font-mono text-xs min-w-[80px]">picture</code>
                <span className="text-gray-700">프로필 이미지 URL</span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Discovery Document */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">2. Discovery Document 표준화</h2>

          <p className="text-gray-700 mb-4">
            모든 OIDC Provider는 <code className="bg-gray-100 px-2 py-0.5 rounded">/.well-known/openid-configuration</code>
            경로에 설정 정보를 제공해야 합니다.
          </p>

          <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto mb-4">
            <div className="text-xs font-mono">
              <div className="text-green-400"># 모든 Provider가 같은 경로 사용</div>
              <div className="mt-1">https://login.microsoftonline.com/tenant/.well-known/openid-configuration</div>
              <div>https://accounts.google.com/.well-known/openid-configuration</div>
              <div>https://kauth.kakao.com/.well-known/openid-configuration</div>
              <div>https://appleid.apple.com/.well-known/openid-configuration</div>
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-semibold text-green-900 mb-3">Discovery Document가 제공하는 정보</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <span className="text-green-600">▸</span>
                <div>
                  <code className="bg-green-100 px-2 py-0.5 rounded font-mono text-xs">issuer</code>
                  <span className="text-gray-700 ml-2">토큰 발급자 식별자</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600">▸</span>
                <div>
                  <code className="bg-green-100 px-2 py-0.5 rounded font-mono text-xs">authorization_endpoint</code>
                  <span className="text-gray-700 ml-2">인증 요청 URL</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600">▸</span>
                <div>
                  <code className="bg-green-100 px-2 py-0.5 rounded font-mono text-xs">token_endpoint</code>
                  <span className="text-gray-700 ml-2">토큰 교환 URL</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600">▸</span>
                <div>
                  <code className="bg-green-100 px-2 py-0.5 rounded font-mono text-xs">jwks_uri</code>
                  <span className="text-gray-700 ml-2">공개 키 정보 URL</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600">▸</span>
                <div>
                  <code className="bg-green-100 px-2 py-0.5 rounded font-mono text-xs">userinfo_endpoint</code>
                  <span className="text-gray-700 ml-2">사용자 정보 조회 URL</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600">▸</span>
                <div>
                  <code className="bg-green-100 px-2 py-0.5 rounded font-mono text-xs">scopes_supported</code>
                  <span className="text-gray-700 ml-2">지원하는 scope 목록</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. 표준 스코프 */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">3. 표준 스코프 (Scopes) 정의</h2>

          <p className="text-gray-700 mb-4">
            OIDC는 표준 scope를 정의하여 모든 Provider가 동일하게 사용하도록 합니다.
          </p>

          <div className="space-y-3">
            <div className="border-l-4 border-blue-500 bg-blue-50 p-4">
              <div className="flex items-center gap-2 mb-2">
                <code className="bg-blue-600 text-white px-2 py-1 rounded font-mono text-sm">openid</code>
                <span className="text-xs text-gray-600">(필수)</span>
              </div>
              <p className="text-sm text-gray-700">
                이 scope가 있어야 OIDC 인증으로 간주됩니다. ID Token을 받을 수 있습니다.
              </p>
            </div>

            <div className="border-l-4 border-green-500 bg-green-50 p-4">
              <div className="flex items-center gap-2 mb-2">
                <code className="bg-green-600 text-white px-2 py-1 rounded font-mono text-sm">profile</code>
              </div>
              <p className="text-sm text-gray-700 mb-2">
                기본 프로필 정보 요청:
              </p>
              <div className="flex flex-wrap gap-1">
                {['name', 'family_name', 'given_name', 'middle_name', 'nickname', 'preferred_username', 'profile', 'picture', 'website', 'gender', 'birthdate', 'zoneinfo', 'locale', 'updated_at'].map(claim => (
                  <code key={claim} className="bg-white px-2 py-0.5 rounded text-xs border border-green-200">
                    {claim}
                  </code>
                ))}
              </div>
            </div>

            <div className="border-l-4 border-purple-500 bg-purple-50 p-4">
              <div className="flex items-center gap-2 mb-2">
                <code className="bg-purple-600 text-white px-2 py-1 rounded font-mono text-sm">email</code>
              </div>
              <p className="text-sm text-gray-700 mb-2">
                이메일 정보 요청:
              </p>
              <div className="flex flex-wrap gap-1">
                <code className="bg-white px-2 py-0.5 rounded text-xs border border-purple-200">email</code>
                <code className="bg-white px-2 py-0.5 rounded text-xs border border-purple-200">email_verified</code>
              </div>
            </div>

            <div className="border-l-4 border-orange-500 bg-orange-50 p-4">
              <div className="flex items-center gap-2 mb-2">
                <code className="bg-orange-600 text-white px-2 py-1 rounded font-mono text-sm">address</code>
              </div>
              <p className="text-sm text-gray-700 mb-2">
                주소 정보 요청:
              </p>
              <div className="flex flex-wrap gap-1">
                <code className="bg-white px-2 py-0.5 rounded text-xs border border-orange-200">address</code>
              </div>
            </div>

            <div className="border-l-4 border-red-500 bg-red-50 p-4">
              <div className="flex items-center gap-2 mb-2">
                <code className="bg-red-600 text-white px-2 py-1 rounded font-mono text-sm">phone</code>
              </div>
              <p className="text-sm text-gray-700 mb-2">
                전화번호 정보 요청:
              </p>
              <div className="flex flex-wrap gap-1">
                <code className="bg-white px-2 py-0.5 rounded text-xs border border-red-200">phone_number</code>
                <code className="bg-white px-2 py-0.5 rounded text-xs border border-red-200">phone_number_verified</code>
              </div>
            </div>
          </div>
        </section>

        {/* 4. UserInfo 엔드포인트 */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">4. UserInfo 엔드포인트 표준화</h2>

          <p className="text-gray-700 mb-4">
            모든 OIDC Provider는 사용자 정보를 조회할 수 있는 표준 엔드포인트를 제공합니다.
          </p>

          <div className="bg-gray-900 text-gray-100 p-4 rounded-lg mb-4">
            <div className="text-xs font-mono">
              <div className="text-green-400"># 표준 요청 방식</div>
              <div className="mt-1">GET /userinfo</div>
              <div>Authorization: Bearer &lt;access_token&gt;</div>
              <div className="mt-3 text-green-400"># 표준 응답 (JSON)</div>
              <div className="mt-1 text-gray-300">{'{'}</div>
              <div className="ml-4">"sub": "248289761001",</div>
              <div className="ml-4">"name": "홍길동",</div>
              <div className="ml-4">"email": "hong@example.com",</div>
              <div className="ml-4">"picture": "https://..."</div>
              <div>{'}'}</div>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              <strong>중요:</strong> ID Token과 UserInfo 엔드포인트는 같은 정보를 제공합니다.
              ID Token은 토큰 자체에 정보가 포함되어 있고, UserInfo는 별도 API 호출이 필요합니다.
            </p>
          </div>
        </section>

        {/* 5. JWKS (JSON Web Key Set) */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">5. JWKS 엔드포인트 표준화</h2>

          <p className="text-gray-700 mb-4">
            ID Token의 서명을 검증하기 위한 공개 키를 제공하는 엔드포인트를 표준화했습니다.
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <h3 className="font-semibold text-blue-900 mb-2">왜 필요한가?</h3>
            <p className="text-sm text-gray-700">
              ID Token은 JWT로, 발급자(IdP)의 비밀 키로 서명됩니다.
              서명을 검증하려면 발급자의 <strong>공개 키</strong>가 필요합니다.
              JWKS는 이 공개 키를 JSON 형식으로 제공합니다.
            </p>
          </div>

          <div className="bg-gray-900 text-gray-100 p-4 rounded-lg">
            <div className="text-xs font-mono">
              <div className="text-green-400"># JWKS 응답 예시</div>
              <div className="mt-1 text-gray-300">{'{'}</div>
              <div className="ml-4">"keys": [</div>
              <div className="ml-8">{'{'}</div>
              <div className="ml-12">"kid": "abc123",</div>
              <div className="ml-12">"kty": "RSA",</div>
              <div className="ml-12">"use": "sig",</div>
              <div className="ml-12">"alg": "RS256",</div>
              <div className="ml-12">"n": "0vx7agoebG...",</div>
              <div className="ml-12">"e": "AQAB"</div>
              <div className="ml-8">{'}'}</div>
              <div className="ml-4">]</div>
              <div>{'}'}</div>
            </div>
          </div>
        </section>

        {/* 표준화의 이점 */}
        <section className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-300 rounded-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">표준화의 이점</h2>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h3 className="font-semibold text-green-700 mb-2 flex items-center gap-2">
                <span>🔄</span>
                <span>재사용성</span>
              </h3>
              <p className="text-sm text-gray-700">
                한 번 OIDC를 구현하면 Microsoft, Google, Kakao, Apple 등
                모든 Provider에서 동일하게 동작합니다.
              </p>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h3 className="font-semibold text-blue-700 mb-2 flex items-center gap-2">
                <span>🔮</span>
                <span>예측 가능성</span>
              </h3>
              <p className="text-sm text-gray-700">
                모든 Provider가 같은 방식으로 동작하므로
                예측 가능하고 디버깅이 쉽습니다.
              </p>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h3 className="font-semibold text-purple-700 mb-2 flex items-center gap-2">
                <span>🛡️</span>
                <span>보안 모범 사례</span>
              </h3>
              <p className="text-sm text-gray-700">
                토큰 검증, 서명 확인, 클레임 검증 등
                보안 모범 사례가 표준에 포함되어 있습니다.
              </p>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h3 className="font-semibold text-orange-700 mb-2 flex items-center gap-2">
                <span>⚡</span>
                <span>빠른 통합</span>
              </h3>
              <p className="text-sm text-gray-700">
                Discovery Document 덕분에
                엔드포인트를 수동으로 설정할 필요가 없습니다.
              </p>
            </div>
          </div>
        </section>

        {/* 실제 사용 예시 */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">이 데모에서 확인할 수 있는 표준화 요소</h2>

          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded border border-gray-200">
              <span className="font-mono text-sm text-blue-600 font-semibold min-w-[40px]">10-11</span>
              <div>
                <p className="font-semibold text-gray-900">Discovery Document</p>
                <p className="text-sm text-gray-600">/.well-known/openid-configuration 조회</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded border border-gray-200">
              <span className="font-mono text-sm text-blue-600 font-semibold min-w-[40px]">12-13</span>
              <div>
                <p className="font-semibold text-gray-900">JWKS 조회</p>
                <p className="text-sm text-gray-600">공개 키 정보 가져오기</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded border border-gray-200">
              <span className="font-mono text-sm text-blue-600 font-semibold min-w-[40px]">14</span>
              <div>
                <p className="font-semibold text-gray-900">ID Token 검증</p>
                <p className="text-sm text-gray-600">표준 클레임 검증 (iss, aud, exp, nbf, nonce, at_hash)</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded border border-gray-200">
              <span className="font-mono text-sm text-blue-600 font-semibold min-w-[40px]">2</span>
              <div>
                <p className="font-semibold text-gray-900">표준 스코프 사용</p>
                <p className="text-sm text-gray-600">openid, profile, email</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

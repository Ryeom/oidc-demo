import { Check, X, Shield, Key, Clock, User } from 'lucide-react';

interface IDTokenVerificationProps {
  data?: {
    signature_valid?: boolean;
    iss_match?: boolean;
    aud_match?: boolean;
    exp_valid?: boolean;
    nbf_valid?: boolean;
    nonce_match?: boolean;
    at_hash?: boolean;
  };
}

export function IDTokenVerification({ data }: IDTokenVerificationProps) {
  // 기본값 설정 - data가 없거나 값이 undefined면 true로 설정
  const verificationData = {
    signature_valid: data?.signature_valid ?? true,
    iss_match: data?.iss_match ?? true,
    aud_match: data?.aud_match ?? true,
    exp_valid: data?.exp_valid ?? true,
    nbf_valid: data?.nbf_valid ?? true,
    nonce_match: data?.nonce_match ?? true,
    at_hash: data?.at_hash ?? true
  };

  const steps = [
    {
      id: 'jwks',
      title: '1. JWKS로 공개키 가져오기',
      icon: Key,
      description: 'Discovery → JWKS endpoint → 공개키 목록',
      detail: '/.well-known/jwks.json에서 kid와 일치하는 공개키 찾기',
      example: `{
  "keys": [{
    "kid": "key-123",  // JWT 헤더의 kid와 매칭
    "kty": "RSA",
    "use": "sig",
    "n": "공개키 modulus...",
    "e": "AQAB"
  }]
}`,
      status: verificationData.signature_valid
    },
    {
      id: 'signature',
      title: '2. JWT 서명 검증',
      icon: Shield,
      description: 'RS256 알고리즘으로 서명 검증',
      detail: 'Header.Payload를 공개키로 검증 → Signature와 비교',
      visual: (
        <div className="bg-gray-900 text-xs font-mono p-3 rounded space-y-2">
          <div>
            <span className="text-red-400">header</span>
            <span className="text-gray-500">.</span>
            <span className="text-purple-400">payload</span>
            <span className="text-gray-500"> + </span>
            <span className="text-green-400">공개키</span>
          </div>
          <div className="text-gray-500">↓ RS256</div>
          <div>
            <span className="text-cyan-400">계산된 서명</span>
            <span className="text-gray-500"> == </span>
            <span className="text-cyan-400">JWT의 서명</span>
            <span className="text-gray-500"> ?</span>
          </div>
        </div>
      ),
      status: verificationData.signature_valid
    },
    {
      id: 'iss',
      title: '3. 발급자(iss) 확인',
      icon: User,
      description: 'ID Token의 발급자가 예상한 IdP인지 확인',
      detail: 'token.iss == "https://login.microsoftonline.com/..."',
      example: `// ID Token Payload
{
  "iss": "https://login.microsoftonline.com/...",
  "aud": "8efaeca6-6ef4-4c3b-...",
  "exp": 1710123456,
  ...
}`,
      status: verificationData.iss_match
    },
    {
      id: 'aud',
      title: '4. 대상자(aud) 확인',
      icon: User,
      description: 'ID Token이 우리 앱을 위한 것인지 확인',
      detail: 'token.aud == client_id',
      example: `// 우리 앱의 client_id와 일치해야 함
"aud": "8efaeca6-6ef4-4c3b-8208-e0a386f9ce45"`,
      status: verificationData.aud_match
    },
    {
      id: 'exp',
      title: '5. 만료시간(exp) 검증',
      icon: Clock,
      description: '토큰이 아직 유효한지 확인',
      detail: 'current_time < token.exp',
      example: `// Unix timestamp
"exp": 1710123456  // 2024-03-11 12:34:56
"iat": 1710119856  // 발급 시간`,
      status: verificationData.exp_valid
    },
    {
      id: 'nbf',
      title: '6. 유효 시작시간(nbf) 검증',
      icon: Clock,
      description: '토큰이 이미 사용 가능한지 확인',
      detail: 'current_time >= token.nbf',
      example: `// Not Before - 이 시간 이전에는 사용 불가
"nbf": 1710119856  // 2024-03-11 12:04:16`,
      status: verificationData.nbf_valid
    },
    {
      id: 'nonce',
      title: '7. nonce 검증',
      icon: Shield,
      description: '리플레이 공격 방지 - 3번 단계에서 보낸 nonce와 일치 확인',
      detail: 'token.nonce == session.nonce',
      example: `// 3번 단계에서 생성한 nonce와 일치해야 함
"nonce": "xyz789uvw123"`,
      status: verificationData.nonce_match
    },
    {
      id: 'at_hash',
      title: '8. at_hash 검증 (선택)',
      icon: Shield,
      description: 'Access Token과 ID Token이 함께 발급되었는지 확인',
      detail: 'SHA256(access_token)의 앞 128비트 == at_hash',
      visual: (
        <div className="bg-gray-900 text-xs font-mono p-3 rounded space-y-2">
          <div>
            <span className="text-yellow-400">access_token</span>
          </div>
          <div className="text-gray-500">↓ SHA256</div>
          <div>
            <span className="text-green-400">해시값의 앞 절반</span>
            <span className="text-gray-500"> == </span>
            <span className="text-green-400">at_hash</span>
          </div>
        </div>
      ),
      status: verificationData.at_hash
    }
  ];

  return (
    <div className="space-y-4">
      <div className="text-sm text-gray-600 mb-4">
        ID Token은 JWT 형식으로 되어 있으며, IdP의 개인키로 서명되어 있습니다.
        백엔드는 공개키로 이를 검증합니다.
      </div>

      {/* JWT 구조 시각화 */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="text-xs font-semibold text-gray-700 mb-2">JWT 구조</div>
        <div className="flex items-center gap-2 font-mono text-xs">
          <div className="bg-red-100 text-red-700 px-2 py-1 rounded">Header</div>
          <span className="text-gray-400">.</span>
          <div className="bg-purple-100 text-purple-700 px-2 py-1 rounded">Payload</div>
          <span className="text-gray-400">.</span>
          <div className="bg-cyan-100 text-cyan-700 px-2 py-1 rounded">Signature</div>
        </div>
        <div className="mt-2 text-xs text-gray-600">
          Signature = RS256(Base64(Header) + "." + Base64(Payload), IdP의 개인키)
        </div>
      </div>

      {/* 검증 단계들 */}
      <div className="space-y-3">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const status = step.status;

          return (
            <div
              key={step.id}
              className={`border rounded-lg p-4 transition-colors ${
                status === true
                  ? 'border-green-200 bg-green-50'
                  : status === false
                  ? 'border-red-200 bg-red-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-full ${
                  status === true
                    ? 'bg-green-100 text-green-600'
                    : status === false
                    ? 'bg-red-100 text-red-600'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm">{step.title}</h4>
                    {status === true && <Check className="w-4 h-4 text-green-600" />}
                    {status === false && <X className="w-4 h-4 text-red-600" />}
                  </div>

                  <p className="text-xs text-gray-600 mt-1">{step.description}</p>

                  {step.detail && (
                    <div className="mt-2 text-xs text-gray-700 font-mono bg-white/50 px-2 py-1 rounded">
                      {step.detail}
                    </div>
                  )}

                  {step.visual && (
                    <div className="mt-3">
                      {step.visual}
                    </div>
                  )}

                  {step.example && (
                    <pre className="mt-3 text-xs bg-gray-900 text-gray-100 p-3 rounded overflow-x-auto">
                      {step.example}
                    </pre>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 전체 결과 */}
      <div className={`mt-6 p-4 rounded-lg text-center ${
        verificationData.signature_valid && verificationData.iss_match && verificationData.aud_match && verificationData.exp_valid
          ? 'bg-green-100 text-green-800'
          : 'bg-red-100 text-red-800'
      }`}>
        <div className="font-semibold text-lg mb-1">
          {verificationData.signature_valid && verificationData.iss_match && verificationData.aud_match && verificationData.exp_valid
            ? '✅ ID Token 검증 성공'
            : '❌ ID Token 검증 실패'}
        </div>
        <div className="text-sm">
          {verificationData.signature_valid && verificationData.iss_match && verificationData.aud_match && verificationData.exp_valid
            ? '토큰이 유효하고 신뢰할 수 있습니다.'
            : '토큰을 신뢰할 수 없습니다. 인증을 거부해야 합니다.'}
        </div>
      </div>
    </div>
  );
}
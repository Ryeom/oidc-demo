interface FECallbackVerificationProps {
  data?: {
    response?: {
      body?: {
        received_callback?: string;
        allowed_callbacks?: string[];
        validation?: string;
        stored_in_session?: boolean;
      };
    };
  };
}

export function FECallbackVerification({ data }: FECallbackVerificationProps) {
  const receivedCallback = data?.response?.body?.received_callback ?? 'https://byb.com/login/callback';
  const allowedCallbacks = data?.response?.body?.allowed_callbacks ?? [
    'https://byb.com/login/callback',
    'https://byb.com/auth/callback',
    'http://localhost:5173/callback'
  ];
  const isValid = data?.response?.body?.validation?.includes('✅') ?? true;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-5">
        <h3 className="text-lg font-bold text-gray-900 mb-2">
          🛡️ FE_CALLBACK 검증
        </h3>
        <p className="text-sm text-gray-700">
          프론트엔드에서 전달받은 리다이렉트 URL이 허용된 주소인지 검증합니다.
          <br />
          보안을 위해 사전에 등록된 URL만 허용합니다.
        </p>
      </div>

      {/* Step 1: Received Callback */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
            1
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">프론트엔드에서 받은 URL</h4>
            <div className="bg-gray-50 border border-gray-200 rounded p-3 font-mono text-sm">
              {receivedCallback}
            </div>
            <p className="text-xs text-gray-600 mt-2">
              프론트엔드가 GET 파라미터로 전달한 redirect_uri 값
            </p>
          </div>
        </div>
      </div>

      {/* Step 2: Allowed List */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
            2
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">허용된 URL 목록</h4>
            <div className="space-y-2">
              {allowedCallbacks.map((url, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded border ${
                    url === receivedCallback
                      ? 'bg-green-50 border-green-300'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {url === receivedCallback && (
                      <span className="text-green-600">✓</span>
                    )}
                    <span className="font-mono text-sm">{url}</span>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-600 mt-3">
              백엔드 설정에 등록된 허용 URL 목록
            </p>
          </div>
        </div>
      </div>

      {/* Step 3: Validation Result */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
            3
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">검증 결과</h4>
            <div className={`p-4 rounded-lg border-2 ${
              isValid
                ? 'bg-green-50 border-green-400'
                : 'bg-red-50 border-red-400'
            }`}>
              <div className="flex items-center gap-3">
                <span className="text-3xl">
                  {isValid ? '✅' : '❌'}
                </span>
                <div>
                  <p className={`font-bold ${isValid ? 'text-green-700' : 'text-red-700'}`}>
                    {isValid ? '허용된 URL' : '허용되지 않은 URL'}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {isValid
                      ? '검증 통과 - 인증 플로우를 계속 진행합니다'
                      : '검증 실패 - 인증을 중단하고 에러를 반환합니다'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Step 4: Session Storage */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
            4
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">세션에 저장</h4>
            <div className="bg-blue-50 border border-blue-200 rounded p-3">
              <p className="text-sm text-gray-700 mb-2">
                검증된 FE_CALLBACK URL을 세션에 저장합니다.
              </p>
              <div className="bg-white border border-gray-300 rounded p-2 font-mono text-xs">
                session.fe_callback = "{receivedCallback}"
              </div>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              15번 단계에서 사용자를 이 URL로 리다이렉트합니다
            </p>
          </div>
        </div>
      </div>

      {/* Why This Matters */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-semibold text-yellow-900 mb-2 flex items-center gap-2">
          <span>⚠️</span>
          <span>왜 검증이 필요한가?</span>
        </h4>
        <ul className="text-sm text-yellow-900 space-y-1.5 ml-6">
          <li className="list-disc">
            <strong>Open Redirect 공격 방지:</strong> 악의적인 URL로의 리다이렉트 차단
          </li>
          <li className="list-disc">
            <strong>피싱 방지:</strong> 공격자가 가짜 사이트로 사용자를 유도하는 것을 방지
          </li>
          <li className="list-disc">
            <strong>인증 코드 탈취 방지:</strong> Authorization Code가 안전한 URL로만 전달되도록 보장
          </li>
        </ul>
      </div>
    </div>
  );
}

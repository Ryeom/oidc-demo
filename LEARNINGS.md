# OIDC 구현 교육 자료 - BYB Purple 프로젝트 분석 기반

## 📚 개요
BYB Purple MemberManage 프로젝트의 실제 프로덕션 OIDC 구현을 분석하여 교육자료에 반영할 주요 학습 포인트를 정리합니다.

## 🎯 핵심 학습 포인트

### 1. 프로바이더별 특성 이해

#### Microsoft (Azure AD)
- **JWT 검증 완벽 구현**: JWKS를 통한 서명 검증, 알고리즘 지원 (RSA, EC)
- **PKCE 필수 강제**: 보안을 위해 PKCE 없으면 에러 발생
- **도메인 제한**: 특정 이메일 도메인만 허용 (@htbeyond.com)
- **Claims 유연성**: email 또는 preferred_username 처리

#### Kakao
- **2단계 사용자 정보 획득**:
  1. Code → Token 교환
  2. Access Token으로 UserInfo API 호출
- **풍부한 프로필 정보**: 이메일, 전화번호, 성별, 생년월일 + 검증 상태
- **SDK 지원**: 네이티브 앱을 위한 별도 엔드포인트
- **ID Token 검증 생략**: UserInfo API를 신뢰 (트레이드오프)

#### Apple Sign In
- **동적 Client Secret**: 매 요청마다 ES256 JWT 생성
- **최소 정보 전략**:
  - scope 파라미터 의도적 제외
  - Apple 제공 이메일/이름 신뢰하지 않음
  - 오직 subject로만 사용자 식별
- **토큰 저장 필수**: 추후 revoke를 위해 MongoDB에 저장

### 2. 보안 구현 패턴

#### PKCE (Proof Key for Code Exchange)
```kotlin
// 실제 구현 예시
fun validatePkce(codeVerifier: String?) {
    val createdCodeChallenge = Base64.getUrlEncoder().withoutPadding()
        .encodeToString(MessageDigest.getInstance("SHA-256")
        .digest(codeVerifier.toByteArray(StandardCharsets.US_ASCII)))

    if (createdCodeChallenge != storedCodeChallenge) {
        throw BybAuthorizationException(
            error = BybAuthorizationError.INVALID_GRANT,
            errorDescription = "Invalid code_verifier"
        )
    }
}
```

**교육 포인트**:
- Microsoft: PKCE 필수 (없으면 에러)
- Kakao/Apple: PKCE 권장 (있으면 검증)
- 실제로는 모든 프로바이더에 PKCE 구현 권장

#### State 파라미터 (CSRF 방지)
```kotlin
// MongoDB ObjectId를 state로 사용
val state = ObjectId().toHexString()
// 저장: clientId, redirectUri, scope, codeChallenge, codeChallengeMethod
// 검증: callback에서 state 일치 확인
```

**교육 포인트**:
- 랜덤하고 예측 불가능한 값 사용
- 서버 측 저장 및 검증 필수
- 일회성 사용 후 삭제

#### ⚠️ Nonce 미구현 (개선 필요)
- 현재 3개 프로바이더 모두 nonce 미사용
- OIDC 표준: ID Token replay attack 방지용
- **교육자료에 nonce 중요성 강조 필요**

### 3. JWT 검증 스펙트럼

| 검증 수준 | 프로바이더 | 방식 | 보안 수준 |
|---------|----------|------|----------|
| **완전 검증** | Microsoft | JWKS 서명 + Claims 검증 | 높음 |
| **API 신뢰** | Kakao | UserInfo API 응답 신뢰 | 중간 |
| **최소 파싱** | Apple | Subject만 추출, 서명 미검증 | 낮음 |

**교육 포인트**:
- 보안 vs 성능/복잡도 트레이드오프
- 비즈니스 요구사항에 따른 선택
- 최소한 issuer, audience, exp 검증은 필수

### 4. Discovery Document 활용

```kotlin
// .well-known/openid-configuration 활용
@Cacheable(cacheNames = ["oidc_configuration"], key = "#uri")
fun getOidcConfiguration(uri: String): OidcConfigurationVo {
    return wellKnownApiClient.getOidcConfiguration(uri)
}
```

**장점**:
- 엔드포인트 하드코딩 방지
- 프로바이더 변경 자동 대응
- 1시간 캐싱으로 성능 최적화

**교육 포인트**:
- Discovery는 OIDC 표준의 핵심
- 캐싱 전략 중요 (TTL 설정)
- Fallback 메커니즘 고려

### 5. 프로바이더별 특이사항

#### Microsoft
```kotlin
// 이메일 도메인 제한 예시
if (!normalizedEmail.endsWith("@htbeyond.com")) {
    throw BybAuthorizationException(
        error = BybAuthorizationError.ACCESS_DENIED,
        errorDescription = "Unauthorized email domain"
    )
}
```

#### Apple
```kotlin
// 동적 Client Secret 생성
fun createClientSecret(): String {
    val claims = JWTClaimsSet.Builder()
        .audience("https://appleid.apple.com")
        .subject(clientId)
        .issuer(teamId)
        .issueTime(Date.from(now))
        .expirationTime(Date.from(now.plus(Duration.ofMinutes(5))))
        .build()

    val header = JWSHeader.Builder(JWSAlgorithm.ES256)
        .keyID(keyId)
        .build()

    return SignedJWT(header, claims).apply { sign(ecdsaSigner) }.serialize()
}
```

#### Kakao
```kotlin
// SDK 지원 엔드포인트
@GetMapping("/kakao/sdk/authorize")
fun authorizeForSdk(): KakaoSdkAuthorizeResponse {
    return KakaoSdkAuthorizeResponse(
        state = ObjectId().toHexString(),
        redirectUri = kakaoProperties.redirectUri
    )
}
```

### 6. 에러 처리 패턴

```kotlin
// 통일된 에러 응답
data class AuthorizationRedirectErrorView(
    val redirectUri: String,
    val error: BybAuthorizationError,  // 표준 OAuth 에러 코드
    val errorDescription: String?,
    val errorUri: String?,
    val state: String?
)

// 에러 코드 표준화
enum class BybAuthorizationError {
    INVALID_REQUEST,
    UNAUTHORIZED_CLIENT,
    ACCESS_DENIED,
    UNSUPPORTED_RESPONSE_TYPE,
    INVALID_SCOPE,
    SERVER_ERROR,
    TEMPORARILY_UNAVAILABLE
}
```

### 7. 토큰 관리 전략

| 프로바이더 | 토큰 저장 | 이유 |
|-----------|---------|------|
| Microsoft | ❌ | ID Token에서 필요 정보 모두 획득 |
| Kakao | ✅ | UserInfo API 호출용 |
| Apple | ✅ | Revoke/Disconnect 기능용 |

**교육 포인트**:
- 토큰 저장 여부는 기능 요구사항에 따라 결정
- 저장 시 암호화 고려
- TTL 설정 및 자동 정리 메커니즘

## 🔧 OIDC Demo 개선 제안

### 1. 즉시 반영 사항

#### A. 프로바이더별 탭 추가
- Microsoft / Kakao / Apple 각각의 특성 설명
- 실제 구현 차이점 시각화
- 프로바이더별 요구사항 명시

#### B. JWT 검증 단계 세분화
```
Stage: JWT Validation
├─ 1. JWKS 조회
├─ 2. Key ID (kid) 매칭
├─ 3. 서명 검증
├─ 4. Claims 검증
│   ├─ issuer
│   ├─ audience
│   ├─ expiration
│   └─ nonce (권장)
└─ 5. 비즈니스 로직 (도메인 체크 등)
```

#### C. PKCE 플로우 명확화
- code_verifier 생성 과정 표시
- SHA256 해싱 시각화
- S256 vs plain 방식 비교

#### D. Discovery Document 검증 항목
```json
{
  "검증 항목": {
    "issuer": "요청 URL과 일치 확인",
    "authorization_endpoint": "필수 존재",
    "token_endpoint": "필수 존재",
    "jwks_uri": "필수 존재",
    "response_types_supported": "code 포함 확인",
    "code_challenge_methods_supported": "S256 지원 확인"
  }
}
```

### 2. 교육 콘텐츠 추가

#### A. "왜 이렇게 하는가?" 섹션
- **PKCE**: Public Client vs Confidential Client
- **Nonce**: Replay Attack 시나리오
- **State**: CSRF 공격 예시
- **JWT 검증**: 서명 위조 시 발생 문제

#### B. 실제 에러 시나리오
- Invalid state → CSRF 공격 가능성
- Expired token → 재인증 필요
- Invalid signature → 토큰 위조 시도
- Domain mismatch → 접근 권한 없음

#### C. 프로바이더 선택 가이드
```
Microsoft Azure AD
├─ 장점: 엔터프라이즈 통합, 풍부한 Claims
├─ 단점: 복잡한 설정, 테넌트 관리
└─ 적합: B2B, 기업 내부 시스템

Kakao
├─ 장점: 한국 사용자 친숙, 풍부한 프로필
├─ 단점: 한국 한정, SDK 의존성
└─ 적합: B2C, 한국 서비스

Apple Sign In
├─ 장점: iOS 생태계 통합, 프라이버시
├─ 단점: 최소 정보, 복잡한 설정
└─ 적합: iOS 앱 필수, 프라이버시 중시
```

### 3. 인터랙티브 기능

#### A. 토큰 조작 시뮬레이션
- JWT 일부 변경 시 검증 실패 데모
- 만료 시간 조작 → 검증 실패
- Signature 제거 → 검증 실패

#### B. PKCE 시뮬레이션
- code_verifier 생성
- SHA256 해싱 과정
- 잘못된 verifier → 교환 실패

#### C. 에러 처리 플로우
- 각 단계별 실패 시나리오
- 에러 응답 포맷 표시
- 복구 방법 안내

## 📊 구현 우선순위 매트릭스

| 기능 | 중요도 | 난이도 | 우선순위 |
|------|-------|-------|---------|
| Nonce 구현 | 높음 | 낮음 | **1** |
| Discovery 시각화 | 높음 | 중간 | **2** |
| PKCE 데모 | 높음 | 중간 | **3** |
| JWT 검증 상세화 | 중간 | 높음 | **4** |
| 프로바이더별 탭 | 중간 | 낮음 | **5** |
| 에러 시나리오 | 낮음 | 중간 | **6** |

## 🎓 핵심 교육 메시지

### 1. "완벽한 보안은 없다"
- 각 프로바이더의 트레이드오프 이해
- 비즈니스 요구사항과 보안 수준 균형

### 2. "표준 준수의 중요성"
- OIDC/OAuth 2.1 표준 진화
- 미래 호환성 확보

### 3. "실제 구현의 복잡성"
- 프로바이더별 특이사항 대응
- 에러 처리와 복구 메커니즘

### 4. "보안은 레이어드 접근"
- State (CSRF 방지)
- Nonce (Replay 방지)
- PKCE (Code 가로채기 방지)
- JWT 검증 (토큰 위조 방지)

## 📝 참고 자료

### 분석된 프로젝트 경로
```
/Users/ryeom/htbeyond/byb/purple/app/membermanage/
└── src/main/kotlin/com/htbeyond/mid/membermanage/integration/
    ├── microsoft/  # Azure AD OIDC
    ├── kakao/      # Kakao OAuth
    ├── apple/      # Apple Sign In
    └── common/     # 공통 유틸리티
```

### 주요 학습 파일
- JWT 검증: `microsoft/config/MicrosoftJwtConfig.kt`
- PKCE 구현: `byb/dto/AuthorizationCodeDto.kt`
- Apple Secret: `apple/AppleClientSecretUtils.kt`
- Discovery: `common/oidc/service/WellKnownApiClientService.kt`

---
*작성일: 2024년 3월 15일*
*기반: BYB Purple MemberManage 프로덕션 코드 분석*
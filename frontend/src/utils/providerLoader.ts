// IdP Provider 설정 타입
export interface ProviderConfig {
  id: string;
  name: string;
  displayName: string;
  description: string;
  issuer: string;
  authorizationEndpoint: string;
  tokenEndpoint: string;
  discoveryEndpoint: string | null;
  jwksEndpoint: string | null;
  scopes: string[];
  icon?: string;
  color?: string;
  note?: string;
}

export interface ProvidersIndex {
  providers: ProviderConfig[];
}

/**
 * 사용 가능한 IdP Provider 목록을 가져옵니다
 */
export async function fetchProviders(): Promise<ProviderConfig[]> {
  const response = await fetch('/providers/providers.json');
  if (!response.ok) {
    throw new Error('Failed to load providers');
  }
  const data: ProvidersIndex = await response.json();
  return data.providers;
}

/**
 * 특정 Provider 설정을 ID로 가져옵니다
 */
export function getProviderById(
  providers: ProviderConfig[],
  id: string
): ProviderConfig | undefined {
  return providers.find(p => p.id === id);
}

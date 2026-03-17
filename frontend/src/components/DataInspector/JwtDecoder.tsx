import { useMemo } from 'react';
import { JsonViewer } from './JsonViewer';

interface JwtDecoderProps {
  token: string;
}

function safeBase64Decode(str: string): string {
  try {
    // Base64url to Base64
    const padded = str.replace(/-/g, '+').replace(/_/g, '/');

    // Decode base64 to binary string
    const binaryString = atob(padded);

    // Convert binary string to UTF-8
    // This handles multi-byte UTF-8 characters properly
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    // Use TextDecoder to properly decode UTF-8
    const decoder = new TextDecoder('utf-8');
    return decoder.decode(bytes);
  } catch {
    return '{}';
  }
}

export function JwtDecoder({ token }: JwtDecoderProps) {
  const parts = useMemo(() => {
    const [headerB64, payloadB64, signature] = token.split('.');
    const header = JSON.parse(safeBase64Decode(headerB64 || ''));
    const payload = JSON.parse(safeBase64Decode(payloadB64 || ''));
    return { headerB64, payloadB64, signature, header, payload };
  }, [token]);

  return (
    <div className="space-y-4">
      {/* Raw token with color coding */}
      <div>
        <div className="text-xs text-gray-600 uppercase tracking-wider mb-2">
          원본 JWT
        </div>
        <div className="text-xs font-mono bg-white rounded-lg p-4 break-all border border-gray-200 shadow-sm leading-relaxed">
          <span className="text-red-500">{parts.headerB64}</span>
          <span className="text-gray-400">.</span>
          <span className="text-purple-600">{parts.payloadB64}</span>
          <span className="text-gray-400">.</span>
          <span className="text-cyan-600">{parts.signature}</span>
        </div>
      </div>

      {/* Decoded parts */}
      <div className="grid grid-cols-1 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-xs font-semibold text-red-600 uppercase">
              헤더
            </span>
          </div>
          <JsonViewer data={parts.header} />
        </div>

        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-purple-600" />
            <span className="text-xs font-semibold text-purple-600 uppercase">
              페이로드
            </span>
          </div>
          <JsonViewer data={parts.payload} />
        </div>

        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-cyan-600" />
            <span className="text-xs font-semibold text-cyan-600 uppercase">
              서명
            </span>
          </div>
          <div className="text-xs font-mono bg-white rounded-lg p-4 break-all border border-gray-200 shadow-sm text-cyan-600">
            {parts.signature}
          </div>
        </div>
      </div>
    </div>
  );
}

import { Fragment } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { JsonViewer } from './JsonViewer';
import { JwtDecoder } from './JwtDecoder';
import type { StageNumber, StageData } from '../../types';

interface DataInspectorProps {
  viewingStage: StageNumber;
  stageHistory: Map<StageNumber, StageData>;
}

const STAGE_TITLES: Record<StageNumber, string> = {
  0: '',
  1: '인증 요청',
  2: '인증 코드',
  3: '토큰 응답',
  4: '사용자 정보',
};

export function DataInspector({ viewingStage, stageHistory }: DataInspectorProps) {
  const stageData = stageHistory.get(viewingStage);

  if (viewingStage === 0 || !stageData) {
    return (
      <div className="h-full flex items-center justify-center text-gray-600 text-sm">
        인증 흐름을 시작하면 여기에 데이터가 표시됩니다
      </div>
    );
  }

  const data = stageData.data;
  const idToken = data?.id_token as string | undefined;
  const userinfo = data?.userinfo as Record<string, unknown> | undefined;
  const verificationDetails = data?.verification_details as Record<string, unknown> | undefined;

  return (
    <div className="h-full overflow-auto p-4">
      <AnimatePresence mode="wait">
        <motion.div
          key={viewingStage}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.25 }}
          className="space-y-4"
        >
          <h2 className="text-sm font-semibold text-gray-700 border-b border-gray-200 pb-2">
            {STAGE_TITLES[viewingStage]}
          </h2>

          {/* Stage 1 & 2: show raw data */}
          {(viewingStage === 1 || viewingStage === 2) && data && (
            <JsonViewer data={data} label="데이터" />
          )}

          {/* Stage 3: JWT Decoder + token data */}
          {viewingStage === 3 && (
            <Fragment>
              {idToken && <JwtDecoder token={idToken} />}
              {data && (
                <JsonViewer
                  data={{
                    access_token: data.access_token,
                    token_type: data.token_type,
                    expires_in: data.expires_in,
                    refresh_token: data.refresh_token,
                  }}
                  label="토큰 응답"
                />
              )}
            </Fragment>
          )}

          {/* Stage 4: UserInfo + verification */}
          {viewingStage === 4 && (
            <Fragment>
              {userinfo && (
                <div>
                  {userinfo.picture && typeof userinfo.picture === 'string' && (
                    <div className="flex items-center gap-3 mb-4 p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
                      <img
                        src={userinfo.picture}
                        alt="Profile"
                        className="w-12 h-12 rounded-full"
                      />
                      <div>
                        <div className="text-sm font-semibold text-gray-800">
                          {userinfo.name && typeof userinfo.name === 'string' ? userinfo.name : ''}
                        </div>
                        <div className="text-xs text-gray-600">
                          {userinfo.email && typeof userinfo.email === 'string' ? userinfo.email : ''}
                        </div>
                      </div>
                    </div>
                  )}
                  <JsonViewer data={userinfo} label="사용자 정보" />
                </div>
              )}
              {verificationDetails && (
                <JsonViewer data={verificationDetails} label="ID 토큰 검증" />
              )}
            </Fragment>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

import { AlertTriangle, CheckCircle2 } from "lucide-react";
import React from "react";

type ConfigStatusProps = {
  youtubeApiKeyReady: boolean;
  lmStudioBaseUrl?: string;
  lmStudioModel?: string;
};

export function ConfigStatus({
  youtubeApiKeyReady,
  lmStudioBaseUrl = "http://localhost:1234/v1",
  lmStudioModel,
}: ConfigStatusProps) {
  const modelReady = Boolean(lmStudioModel);
  const lmStudioReady = Boolean(lmStudioBaseUrl) && modelReady;

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-zinc-400">
      <span className="inline-flex items-center gap-1.5">
        {youtubeApiKeyReady ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-[#22c55e]" aria-hidden="true" />
        ) : (
          <AlertTriangle className="h-3.5 w-3.5 text-[#f59e0b]" aria-hidden="true" />
        )}
        YouTube API 키 {youtubeApiKeyReady ? "준비됨" : "필요함"}
      </span>
      <span className="inline-flex items-center gap-1.5">
        {lmStudioReady ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-[#22c55e]" aria-hidden="true" />
        ) : (
          <AlertTriangle className="h-3.5 w-3.5 text-[#f59e0b]" aria-hidden="true" />
        )}
        LM Studio: {lmStudioBaseUrl ? `${lmStudioBaseUrl} 사용` : "기본값 사용"}
      </span>
      <span className="inline-flex items-center gap-1.5">
        {modelReady ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-[#22c55e]" aria-hidden="true" />
        ) : (
          <AlertTriangle className="h-3.5 w-3.5 text-[#f59e0b]" aria-hidden="true" />
        )}
        모델명 {modelReady ? lmStudioModel : "fallback 가능"}
      </span>
    </div>
  );
}

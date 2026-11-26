export interface ToolResult {
  ok: boolean;
  output?: string;
  data?: Record<string, unknown>;
  error?: string;
  warnings?: string[];
  mimeType?: string;
  fileName?: string;
}

export interface ToolEngineContext {
  toolId: string;
  input: string;
  options?: Record<string, unknown>;
}

export type PureToolEngine = (ctx: ToolEngineContext) => Promise<ToolResult> | ToolResult;

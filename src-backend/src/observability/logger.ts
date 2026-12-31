export type LogLevel = "silent" | "error" | "warn" | "info";
export type LogContext = Record<string, unknown>;

export interface Logger {
  error: (context: LogContext) => void;
  info: (context: LogContext) => void;
  warn: (context: LogContext) => void;
}

const levelRank: Record<LogLevel, number> = {
  silent: 0,
  error: 1,
  warn: 2,
  info: 3,
};

export function createConsoleLogger(level: LogLevel): Logger {
  const enabled = (candidate: Exclude<LogLevel, "silent">) =>
    levelRank[level] >= levelRank[candidate];
  const serialize = (candidate: Exclude<LogLevel, "silent">, context: LogContext) =>
    JSON.stringify({ level: candidate, timestamp: new Date().toISOString(), ...context });

  return {
    error: (context) => {
      if (enabled("error")) console.error(serialize("error", context));
    },
    info: (context) => {
      if (enabled("info")) console.info(serialize("info", context));
    },
    warn: (context) => {
      if (enabled("warn")) console.warn(serialize("warn", context));
    },
  };
}

export function createSilentLogger(): Logger {
  return {
    error: () => undefined,
    info: () => undefined,
    warn: () => undefined,
  };
}

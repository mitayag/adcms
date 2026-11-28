/** Standard success envelope used by ADCMS HTTP APIs. */
export interface ApiSuccess<T> {
  data: T;
}

/** Machine-readable API error fields shared by web and API. */
export interface ApiErrorField {
  path: string;
  code: string;
  message?: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    fields?: ApiErrorField[];
    requestId?: string;
  };
}

export type HealthState = 'ok' | 'degraded' | 'down';

export interface LivenessPayload {
  status: 'ok';
  app: string;
  version: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
}

export interface DependencyStatus {
  configured: boolean;
  status: 'not_configured' | 'not_checked' | 'up' | 'down';
  message?: string;
}

export interface ReadinessPayload {
  status: HealthState;
  ready: boolean;
  app: string;
  version: string;
  timestamp: string;
  dependencies: {
    database: DependencyStatus;
    redis: DependencyStatus;
  };
}

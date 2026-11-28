import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { DependencyStatus } from '@adcms/shared';

export interface WorkerHealthContext {
  isRunning(): boolean;
  version: string;
  registeredJobs: number;
  probeRedis(): Promise<DependencyStatus>;
}

function send(response: ServerResponse, statusCode: number, body: unknown): void {
  const payload = JSON.stringify(body);
  response.writeHead(statusCode, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(payload),
  });
  response.end(payload);
}

/**
 * Minimal worker health server. Liveness reflects the process lifecycle; readiness
 * always reports that no job processing is available because Stage 1B registers no
 * jobs, while Redis connectivity is reported separately.
 */
export class WorkerHealthServer {
  private server?: Server;
  private actualPort = 0;

  constructor(
    private readonly port: number,
    private readonly host: string,
    private readonly context: WorkerHealthContext,
  ) {}

  get boundPort(): number {
    return this.actualPort;
  }

  async start(): Promise<number> {
    this.server = createServer((request, response) => {
      void this.handle(request, response);
    });

    await new Promise<void>((resolve, reject) => {
      this.server?.once('error', reject);
      this.server?.listen(this.port, this.host, () => {
        const address = this.server?.address();
        this.actualPort =
          typeof address === 'object' && address !== null ? address.port : this.port;
        resolve();
      });
    });
    return this.actualPort;
  }

  async stop(): Promise<void> {
    if (!this.server) return;
    const server = this.server;
    this.server = undefined;
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }

  private async handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const path = (request.url ?? '/').split('?')[0];
    const base = {
      service: 'adcms-worker',
      version: this.context.version,
      timestamp: new Date().toISOString(),
      registeredJobs: this.context.registeredJobs,
      jobProcessingReady: false,
    };

    if (path === '/health') {
      const running = this.context.isRunning();
      send(response, running ? 200 : 503, {
        ...base,
        status: running ? 'ok' : 'down',
      });
      return;
    }

    if (path === '/ready') {
      const redis = await this.context.probeRedis();
      send(response, 503, {
        ...base,
        status: 'degraded',
        ready: false,
        redis,
      });
      return;
    }

    send(response, 404, { error: { code: 'NOT_FOUND', message: 'Not found.' } });
  }
}

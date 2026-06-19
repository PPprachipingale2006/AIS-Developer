export interface Deployment {
  id: string;
  version: string;
  status: 'success' | 'failed' | 'building' | 'rolled_back';
  cluster: string;
  timestamp: string;
  commitsAhead: number;
  environment: 'development' | 'staging' | 'production';
  logs: string[];
}

export interface Model {
  id: string;
  name: string;
  parameters: string;
  latency: string;
  errorRate: string;
  status: 'active' | 'deploying' | 'offline';
  description: string;
}

export interface ApiKey {
  id: string;
  name: string;
  key: string;
  prefix: string;
  created: string;
  lastUsed: string;
  scopes: ('read' | 'write' | 'admin')[];
  status: 'active' | 'revoked';
}

export interface MetricPoint {
  time: string;
  cpu: number;
  memory: number;
  requests: number;
  latency: number;
}

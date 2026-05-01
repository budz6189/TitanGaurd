export enum ThreatLevel {
  CLEAN = 'CLEAN',
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface ScanResult {
  id: string;
  timestamp: string;
  target: string; // File name or URL
  type: 'file' | 'url';
  threatLevel: ThreatLevel;
  score: number; // 0-100
  summary: string;
  details: string[];
  recommendation: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  action: string;
  status: 'allowed' | 'blocked' | 'flagged';
  origin: string;
}

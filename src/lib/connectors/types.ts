export interface SearchParams {
  query: string; location?: string; remote?: boolean; contract?: string;
  experience?: string; publishedSinceDays?: number;
}

export interface JobResult {
  title: string; companyName: string; location?: string; remote?: boolean;
  contract?: string; experience?: string; description: string;
  url: string; source: string; publishedAt?: string; collectedAt: string;
}

export interface JobSourceConnector {
  id: string; label: string;
  /** Variables d'environnement requises. */
  requiredEnv: string[];
  isConfigured(): boolean;
  search(p: SearchParams): Promise<JobResult[]>;
}

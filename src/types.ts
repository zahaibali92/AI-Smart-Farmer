export interface User {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export type IndexingStatus = 'pending' | 'submitted' | 'indexed' | 'failed' | 'unknown';

export interface Backlink {
  id: string;
  userId: string;
  url: string;
  notes?: string;
  status: IndexingStatus;
  lastCheckedAt?: string;
  createdAt: string;
  updatedAt: string;
  attempts: number;
}

export interface DatabaseSchema {
  users: User[];
  links: Backlink[];
}

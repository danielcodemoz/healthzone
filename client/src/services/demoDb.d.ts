export const DEMO_STORAGE_KEY: string;
export const DEMO_EMAIL: string;
export const DEMO_USERNAME: string;
export const DEMO_PASSWORD: string;

export interface DemoStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface DemoRequest {
  method?: string;
  url?: string;
  data?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
  headers?: Record<string, string | undefined>;
}

export interface DemoResult {
  status: number;
  data: any;
  mutated: boolean;
}

export function memoryStorage(): DemoStorage;
export function browserStorage(): DemoStorage;
export function handleDemoRequest(storage: DemoStorage, req?: DemoRequest): DemoResult;

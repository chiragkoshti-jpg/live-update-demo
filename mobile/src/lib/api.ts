import type { SiteInspection } from './inspections';

export type User = { id: number; name: string; email: string };
export type Session = { token: string; user: User };
export type Dashboard = {
  user: User;
  summary: { total: number; this_week: number; not_safe: number; average_rating: number | null };
  recent: SiteInspection[];
};
export type FieldErrors = Record<string, string>;

const TIMEOUT_MS = 15000;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: FieldErrors = {},
  ) {
    super(message);
  }
}

export function normaliseServer(input: string): string {
  const value = input.trim().replace(/\/+$/, '');
  return !value || /^https?:\/\//i.test(value) ? value : `http://${value}`;
}

export async function request<T>(
  server: string,
  path: string,
  options: { method?: string; body?: object; token?: string | null } = {},
): Promise<T> {
  if (!server) throw new ApiError('Enter the server address first.', 0);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    let response: Response;
    let text: string;
    try {
      response = await fetch(`${server}/api${path}`, {
        method: options.method ?? 'GET',
        headers: {
          Accept: 'application/json',
          ...(options.body ? { 'Content-Type': 'application/json' } : {}),
          ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
        },
        body: options.body ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });
      text = await response.text();
    } catch {
      throw new ApiError(`Could not reach ${server}. Check the address and that the backend is running.`, 0);
    }

    let data: any = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      throw new ApiError(`${server} did not reply like the demo backend. Check the address.`, response.status);
    }

    if (!response.ok) {
      const fields: FieldErrors = {};
      for (const [key, messages] of Object.entries(data?.errors ?? {})) {
        fields[key] = (messages as string[])[0];
      }
      throw new ApiError(data?.message ?? 'Something went wrong.', response.status, fields);
    }
    return data as T;
  } finally {
    clearTimeout(timer);
  }
}

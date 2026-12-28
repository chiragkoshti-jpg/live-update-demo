import { UploadType } from 'expo-file-system';
import type { File } from 'expo-file-system';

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

    return readReply<T>(server, response.status, text);
  } finally {
    clearTimeout(timer);
  }
}

// Sends one file as form data. There is no short time limit here, because a photo can take a while.
export async function uploadFile<T>(server: string, path: string, file: File, field: string, token: string | null): Promise<T> {
  let reply: { status: number; body: string };
  try {
    reply = await file.upload(`${server}/api${path}`, {
      uploadType: UploadType.MULTIPART,
      fieldName: field,
      headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    });
  } catch (cause) {
    console.warn('Upload failed', cause);
    throw new ApiError(`Could not send the file to ${server}. Check that the backend is running and try again.`, 0);
  }
  return readReply<T>(server, reply.status, reply.body);
}

function readReply<T>(server: string, status: number, text: string): T {
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new ApiError(`${server} did not reply like the demo backend. Check the address.`, status);
  }

  if (status < 200 || status >= 300) {
    const fields: FieldErrors = {};
    for (const [key, messages] of Object.entries(data?.errors ?? {})) {
      fields[key] = (messages as string[])[0];
    }
    throw new ApiError(data?.message ?? 'Something went wrong.', status, fields);
  }
  return data as T;
}

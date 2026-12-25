import { useState } from 'react';

import { ApiError } from './api';
import type { FieldErrors } from './api';

// Runs a form action and keeps its busy state and error messages.
export function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fields, setFields] = useState<FieldErrors>({});

  async function submit(action: () => Promise<void>) {
    setBusy(true);
    setError('');
    setFields({});
    try {
      await action();
    } catch (cause) {
      const fieldErrors = cause instanceof ApiError ? cause.fields : {};
      setFields(fieldErrors);
      if (Object.keys(fieldErrors).length === 0) {
        setError(cause instanceof Error ? cause.message : 'Something went wrong.');
      }
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, fields, submit };
}

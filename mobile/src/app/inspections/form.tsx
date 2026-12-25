import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { DateField } from '../../components/date-field';
import { CheckboxField, RadioField, SwitchField } from '../../components/inputs';
import { SignaturePad } from '../../components/signature-pad';
import type { SignaturePadHandle } from '../../components/signature-pad';
import { Button, Card, Field, Message, Screen } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { INSPECTION_TYPES, PROBLEMS, toIsoDate } from '../../lib/inspections';
import type { One, SiteInspection } from '../../lib/inspections';
import { useSubmit } from '../../lib/use-submit';

export default function InspectionFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { call } = useAuth();
  const [inspection, setInspection] = useState<SiteInspection | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    call<One>(`/site-inspections/${id}`)
      .then(({ data }) => setInspection(data))
      .catch((cause: Error) => setError(cause.message));
  }, [call, id]);

  return (
    <Screen>
      <Stack.Screen options={{ title: id ? 'Edit site inspection' : 'New site inspection' }} />
      {error ? <Message kind="error">{error}</Message> : null}
      {id && !inspection ? error ? null : <ActivityIndicator /> : <InspectionForm inspection={inspection} />}
    </Screen>
  );
}

function InspectionForm({ inspection }: { inspection: SiteInspection | null }) {
  const { call } = useAuth();
  const { busy, error, fields, submit } = useSubmit();
  const pad = useRef<SignaturePadHandle>(null);
  const [siteName, setSiteName] = useState(inspection?.site_name ?? '');
  const [date, setDate] = useState(inspection?.inspection_date ?? toIsoDate(new Date()));
  const [type, setType] = useState(inspection?.inspection_type ?? INSPECTION_TYPES[0]);
  const [workers, setWorkers] = useState(inspection ? String(inspection.workers_on_site) : '');
  const [problems, setProblems] = useState<string[]>(inspection?.problems ?? []);
  const [safe, setSafe] = useState(inspection?.safe_to_work ?? true);
  const [notes, setNotes] = useState(inspection?.notes ?? '');
  const [strokes, setStrokes] = useState<string[]>(inspection?.signature_strokes ?? []);

  const save = () =>
    submit(async () => {
      // Send the signature only when it is new or changed. An empty pad is sent as missing,
      // so the backend answers "Please sign before saving".
      const signatureChanged = strokes !== inspection?.signature_strokes;
      const signature = signatureChanged && strokes.length > 0 ? await pad.current?.toPng() : '';

      await call<One>(inspection ? `/site-inspections/${inspection.id}` : '/site-inspections', {
        method: inspection ? 'PUT' : 'POST',
        body: {
          site_name: siteName.trim(),
          inspection_date: date,
          inspection_type: type,
          workers_on_site: workers.trim(),
          problems,
          safe_to_work: safe,
          notes: notes.trim(),
          ...(signatureChanged ? { signature, signature_strokes: strokes } : {}),
        },
      });
      router.back();
    });

  const hasFieldErrors = Object.keys(fields).length > 0;

  return (
    <Card>
      <Field label="Site name" value={siteName} onChangeText={setSiteName} error={fields.site_name} placeholder="Victoria Street" autoCapitalize="words" maxLength={100} />
      <DateField label="Date of inspection" value={date} onChange={setDate} error={fields.inspection_date} />
      <RadioField label="Type of inspection" options={INSPECTION_TYPES} value={type} onChange={setType} error={fields.inspection_type} />
      <Field label="Workers on site" value={workers} onChangeText={setWorkers} error={fields.workers_on_site} inputMode="numeric" maxLength={5} />
      <CheckboxField label="Problems found" options={PROBLEMS} value={problems} onChange={setProblems} error={fields.problems} />
      <SwitchField label="Is the site safe to work on?" value={safe} onChange={setSafe} />
      <Field label="Notes" value={notes} onChangeText={setNotes} error={fields.notes} multiline maxLength={2000} style={{ minHeight: 96, paddingVertical: 12, textAlignVertical: 'top' }} />
      <SignaturePad ref={pad} strokes={strokes} onChange={setStrokes} error={fields.signature ?? fields.signature_strokes} />
      {error ? <Message kind="error">{error}</Message> : null}
      {hasFieldErrors ? <Message kind="error">Some fields need your attention. Check the messages above.</Message> : null}
      <Button title="Save" busy={busy} onPress={save} />
    </Card>
  );
}

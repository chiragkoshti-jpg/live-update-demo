import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { DateField, TimeField } from '../../components/date-field';
import { ImageField } from '../../components/image-field';
import { CheckboxField, RadioField, RatingField, SwitchField } from '../../components/inputs';
import { SelectField } from '../../components/select-field';
import { SignatureField } from '../../components/signature-field';
import type { SignatureFieldHandle } from '../../components/signature-field';
import { Button, Card, Field, Message, Screen } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { INSPECTION_TYPES, PROBLEMS, toIsoDate, toTime, WEATHER } from '../../lib/inspections';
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
  const signatureField = useRef<SignatureFieldHandle>(null);
  const [siteName, setSiteName] = useState(inspection?.site_name ?? '');
  const [inspectorName, setInspectorName] = useState(inspection?.inspector_name ?? '');
  const [date, setDate] = useState(inspection?.inspection_date ?? toIsoDate(new Date()));
  const [time, setTime] = useState(inspection?.inspection_time ?? toTime(new Date()));
  const [type, setType] = useState(inspection?.inspection_type ?? INSPECTION_TYPES[0]);
  const [weather, setWeather] = useState(inspection?.weather ?? '');
  const [managerEmail, setManagerEmail] = useState(inspection?.manager_email ?? '');
  const [phone, setPhone] = useState(inspection?.contact_phone ?? '');
  const [rating, setRating] = useState(inspection?.condition_rating ?? 0);
  const [workers, setWorkers] = useState(inspection ? String(inspection.workers_on_site) : '');
  const [problems, setProblems] = useState<string[]>(inspection?.problems ?? []);
  const [safe, setSafe] = useState(inspection?.safe_to_work ?? true);
  const [notes, setNotes] = useState(inspection?.notes ?? '');
  const [images, setImages] = useState(inspection?.images ?? []);
  const [strokes, setStrokes] = useState<string[]>(inspection?.signature_strokes ?? []);

  const save = () =>
    submit(async () => {
      // Send the signature only when it is new or changed. An empty signature is sent as missing,
      // so the backend answers "Please sign before saving".
      const signatureChanged = strokes !== inspection?.signature_strokes;
      const signature = signatureChanged && strokes.length > 0 ? await signatureField.current?.toPng() : '';

      await call<One>(inspection ? `/site-inspections/${inspection.id}` : '/site-inspections', {
        method: inspection ? 'PUT' : 'POST',
        body: {
          site_name: siteName.trim(),
          inspector_name: inspectorName.trim(),
          inspection_date: date,
          inspection_time: time,
          inspection_type: type,
          weather,
          manager_email: managerEmail.trim(),
          contact_phone: phone.trim(),
          condition_rating: rating || null,
          workers_on_site: workers.trim(),
          problems,
          safe_to_work: safe,
          notes: notes.trim(),
          image_ids: images.map(({ id }) => id),
          ...(signatureChanged ? { signature, signature_strokes: strokes } : {}),
        },
      });
      router.back();
    });

  // A problem with one image comes back as "image_ids.0".
  const imageError = Object.entries(fields).find(([key]) => key.startsWith('image_ids'))?.[1];
  const hasFieldErrors = Object.keys(fields).length > 0;

  return (
    <Card>
      <Field label="Site name" value={siteName} onChangeText={setSiteName} error={fields.site_name} placeholder="Victoria Street" autoCapitalize="words" maxLength={100} />
      <Field label="Inspector name" value={inspectorName} onChangeText={setInspectorName} error={fields.inspector_name} placeholder="Asha Khan" autoCapitalize="words" autoCorrect={false} maxLength={100} />
      <DateField label="Date of inspection" value={date} onChange={setDate} error={fields.inspection_date} />
      <TimeField label="Time of inspection" value={time} onChange={setTime} error={fields.inspection_time} />
      <RadioField label="Type of inspection" options={INSPECTION_TYPES} value={type} onChange={setType} error={fields.inspection_type} />
      <SelectField label="Weather" options={WEATHER} value={weather} onChange={setWeather} error={fields.weather} />
      <Field label="Site manager email" value={managerEmail} onChangeText={setManagerEmail} error={fields.manager_email} placeholder="manager@example.com" autoCapitalize="none" autoCorrect={false} inputMode="email" maxLength={255} />
      <Field label="Contact phone" value={phone} onChangeText={setPhone} error={fields.contact_phone} placeholder="+44 20 7946 0000" inputMode="tel" maxLength={20} />
      <Field label="Workers on site" value={workers} onChangeText={setWorkers} error={fields.workers_on_site} inputMode="numeric" maxLength={5} />
      <CheckboxField label="Problems found" options={PROBLEMS} value={problems} onChange={setProblems} error={fields.problems} />
      <RatingField label="Site condition" value={rating} onChange={setRating} error={fields.condition_rating} />
      <SwitchField label="Is the site safe to work on?" value={safe} onChange={setSafe} />
      <Field label="Notes" value={notes} onChangeText={setNotes} error={fields.notes} multiline maxLength={2000} style={{ minHeight: 96, paddingVertical: 12, textAlignVertical: 'top' }} />
      <ImageField label="Images" value={images} onChange={setImages} error={imageError} />
      <SignatureField ref={signatureField} strokes={strokes} onChange={setStrokes} error={fields.signature ?? fields.signature_strokes} />
      {error ? <Message kind="error">{error}</Message> : null}
      {hasFieldErrors ? <Message kind="error">Some fields need your attention. Check the messages above.</Message> : null}
      <Button title="Save" busy={busy} onPress={save} />
    </Card>
  );
}

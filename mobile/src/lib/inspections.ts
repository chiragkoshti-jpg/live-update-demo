export const INSPECTION_TYPES = ['Daily', 'Weekly', 'After an incident'];
export const PROBLEMS = ['Traffic management', 'Pedestrian routes', 'Hoarding', 'Waste storage', 'Fire safety', 'PPE'];
export const WEATHER = ['Dry', 'Rain', 'High wind', 'Snow or ice', 'Fog'];

// The backend has the same limit, in backend/app/Models/InspectionImage.php.
export const MAX_IMAGES = 10;

// The link stops working after 30 minutes, like signature_url below.
export type InspectionImage = { id: number; url: string };

export type SiteInspection = {
  id: number;
  site_name: string;
  inspection_date: string; // YYYY-MM-DD
  inspection_type: string;
  // These six are null for inspections saved before the fields were added.
  inspector_name: string | null;
  inspection_time: string | null; // HH:MM
  weather: string | null;
  manager_email: string | null;
  contact_phone: string | null;
  condition_rating: number | null; // 1 to 5
  workers_on_site: number;
  problems: string[];
  safe_to_work: boolean;
  notes: string | null;
  images: InspectionImage[];
  signature_strokes: string[];
  // This link stops working after 30 minutes. Loading the list again gives a new one.
  signature_url: string;
  pdf_url: string;
};

// Laravel wraps API resources in "data".
export type One = { data: SiteInspection };
export type Many = { data: SiteInspection[] };

const pad = (value: number) => String(value).padStart(2, '0');

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromIsoDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function toTime(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function showDate(value: string): string {
  return fromIsoDate(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

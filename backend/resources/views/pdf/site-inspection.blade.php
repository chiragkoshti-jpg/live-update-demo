<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Site safety inspection {{ $inspection->id }}</title>
    <style>
        @page { margin: 48px; }
        body { font-family: "DejaVu Sans", sans-serif; font-size: 12px; color: #111827; }
        h1 { font-size: 22px; margin: 0 0 4px; }
        .sub { color: #4B5563; margin: 0 0 24px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { text-align: left; vertical-align: top; padding: 8px; border-bottom: 1px solid #D1D5DB; }
        th { width: 34%; font-weight: bold; }
        .yes { color: #166534; font-weight: bold; }
        .no { color: #B91C1C; font-weight: bold; }
        .signature { margin-top: 28px; page-break-inside: avoid; }
        .signature img { width: 300px; border: 1px solid #D1D5DB; }
        .images { margin-top: 28px; }
        .images td { width: 50%; padding: 0 8px 12px 0; border-bottom: none; }
        .images tr { page-break-inside: avoid; }
        .images img { width: 300px; border: 1px solid #D1D5DB; }
    </style>
</head>
<body>
    <h1>Site safety inspection</h1>
    <p class="sub">LLS Logistics demo &middot; Inspection no. {{ $inspection->id }}</p>

    <table>
        <tr><th>Site name</th><td>{{ $inspection->site_name }}</td></tr>
        <tr><th>Inspector name</th><td>{{ $inspection->inspector_name ?? 'Not recorded' }}</td></tr>
        <tr><th>Date and time</th><td>{{ $inspection->inspection_date->format('d M Y') }}{{ $inspection->inspection_time ? ', '.$inspection->inspection_time : '' }}</td></tr>
        <tr><th>Type of inspection</th><td>{{ $inspection->inspection_type }}</td></tr>
        <tr><th>Weather</th><td>{{ $inspection->weather ?? 'Not recorded' }}</td></tr>
        <tr><th>Site manager email</th><td>{{ $inspection->manager_email ?? 'Not recorded' }}</td></tr>
        <tr><th>Contact phone</th><td>{{ $inspection->contact_phone ?? 'Not recorded' }}</td></tr>
        <tr><th>Workers on site</th><td>{{ number_format($inspection->workers_on_site) }}</td></tr>
        <tr><th>Problems found</th><td>{{ $inspection->problems ? implode(', ', $inspection->problems) : 'None' }}</td></tr>
        <tr><th>Site condition</th><td>{{ $inspection->condition_rating ? $inspection->condition_rating.' out of 5' : 'Not recorded' }}</td></tr>
        <tr>
            <th>Safe to work</th>
            <td class="{{ $inspection->safe_to_work ? 'yes' : 'no' }}">{{ $inspection->safe_to_work ? 'Yes' : 'No' }}</td>
        </tr>
        <tr><th>Notes</th><td>{!! $inspection->notes ? nl2br(e($inspection->notes)) : 'None' !!}</td></tr>
    </table>

    @if ($images->isNotEmpty())
        <div class="images">
            <p><strong>Images</strong></p>
            <table>
                @foreach ($images->chunk(2) as $row)
                    <tr>
                        @foreach ($row as $image)
                            <td><img src="data:image/jpeg;base64,{{ $image }}" alt="Site image"></td>
                        @endforeach
                        @if ($row->count() === 1)
                            <td></td>
                        @endif
                    </tr>
                @endforeach
            </table>
        </div>
    @endif

    <div class="signature">
        <p><strong>Signed by {{ $inspection->user->name }}</strong></p>
        <img src="data:image/png;base64,{{ $signature }}" alt="Signature">
    </div>
</body>
</html>

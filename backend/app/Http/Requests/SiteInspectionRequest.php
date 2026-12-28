<?php

namespace App\Http\Requests;

use App\Models\InspectionImage;
use App\Models\SiteInspection;
use Closure;
use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SiteInspectionRequest extends FormRequest
{
    private const MAX_SIGNATURE_BYTES = 1024 * 1024;

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        // A new inspection must be signed. An edit keeps the old signature unless a new one is sent.
        $signing = $this->isMethod('post') || $this->hasAny(['signature', 'signature_strokes']);
        $signature = $signing ? 'required' : 'sometimes';

        return [
            'site_name' => ['required', 'string', 'max:100'],
            'inspector_name' => ['required', 'string', 'max:100'],
            // "tomorrow" allows for phones in a time zone ahead of the server.
            'inspection_date' => ['required', 'date_format:Y-m-d', 'before_or_equal:tomorrow'],
            'inspection_time' => ['required', 'date_format:H:i'],
            'inspection_type' => ['required', Rule::in(SiteInspection::TYPES)],
            'workers_on_site' => ['required', 'integer', 'min:0', 'max:99999'],
            'weather' => ['required', Rule::in(SiteInspection::WEATHER)],
            'manager_email' => ['required', 'email', 'max:255'],
            'contact_phone' => ['required', 'string', 'max:20', 'regex:/^\+?[0-9 ()-]{7,}$/'],
            'condition_rating' => ['required', 'integer', 'between:1,5'],
            'problems' => ['present', 'array'],
            'problems.*' => ['string', 'distinct', Rule::in(SiteInspection::PROBLEMS)],
            'safe_to_work' => ['required', 'boolean'],
            'notes' => ['nullable', 'required_if:safe_to_work,false', 'string', 'max:2000'],
            // All images to keep. Without this field, an edit leaves the images as they are.
            'image_ids' => ['sometimes', 'array', 'max:'.InspectionImage::MAX_PER_INSPECTION],
            'image_ids.*' => ['integer', 'distinct', Rule::exists('inspection_images', 'id')->where($this->canUseImage(...))],
            'signature' => [$signature, 'string', $this->isPng(...)],
            'signature_strokes' => [$signature, 'array', 'min:1', 'max:500'],
            'signature_strokes.*' => ['string', 'max:50000', 'regex:/^M[ML0-9. ]+$/'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'notes.required_if' => 'Explain why the site is not safe to work on.',
            'contact_phone.regex' => 'Enter a valid phone number.',
            'condition_rating.required' => 'Choose a rating from 1 to 5.',
            'image_ids.max' => 'You can add up to '.InspectionImage::MAX_PER_INSPECTION.' images.',
            'image_ids.*.exists' => 'One of the images is no longer available. Remove it and add it again.',
            'signature.required' => 'Please sign before saving.',
        ];
    }

    public function signaturePng(): ?string
    {
        return $this->has('signature') ? $this->decode($this->input('signature')) : null;
    }

    // The user's own images that are new or already on this inspection.
    private function canUseImage(Builder $query): void
    {
        $query->where('user_id', $this->user()->id)->where(
            fn (Builder $query) => $query->whereNull('site_inspection_id')
                ->orWhere('site_inspection_id', $this->route('site_inspection')),
        );
    }

    private function decode(string $value): ?string
    {
        return base64_decode($value, true) ?: null;
    }

    private function isPng(string $attribute, mixed $value, Closure $fail): void
    {
        $png = is_string($value) ? $this->decode($value) : null;
        $info = $png && strlen($png) <= self::MAX_SIGNATURE_BYTES ? @getimagesizefromstring($png) : false;

        if (! $info || $info[2] !== IMAGETYPE_PNG || $info[0] > 4000 || $info[1] > 4000) {
            $fail('The signature must be a PNG image of 1 MB or less.');
        }
    }
}

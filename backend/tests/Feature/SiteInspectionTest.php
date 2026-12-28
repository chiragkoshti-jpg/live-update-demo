<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SiteInspectionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        Storage::fake('pdfs');
    }

    /**
     * @return array<string, mixed>
     */
    private function form(array $changes = []): array
    {
        return [
            'site_name' => 'Victoria Street', 'inspector_name' => 'Asha Khan', 'inspection_date' => now()->toDateString(), 'inspection_type' => 'Daily',
            'workers_on_site' => 24, 'problems' => ['Hoarding', 'Waste storage'], 'safe_to_work' => true, 'notes' => null,
            'inspection_time' => '09:30', 'weather' => 'Rain', 'manager_email' => 'manager@example.com',
            'contact_phone' => '+44 20 7946 0000', 'condition_rating' => 4,
            'signature' => base64_encode($this->png()), 'signature_strokes' => ['M10 10 L20.5 30'],
            ...$changes,
        ];
    }

    private function png(int $width = 20): string
    {
        $image = imagecreatetruecolor($width, 10);
        ob_start();
        imagepng($image);

        return ob_get_clean();
    }

    public function test_a_check_is_created_and_listed_with_working_links(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/site-inspections', $this->form())
            ->assertCreated()
            ->assertJsonPath('data.site_name', 'Victoria Street')
            ->assertJsonPath('data.problems', ['Hoarding', 'Waste storage'])
            ->assertJsonPath('data.signature_strokes', ['M10 10 L20.5 30']);

        $inspection = $this->getJson('/api/site-inspections')->assertOk()->assertJsonCount(1, 'data')->json('data.0');

        $this->assertSame($this->png(), $this->get($inspection['signature_url'])->assertOk()->streamedContent());
        $this->assertSame('Rain', $inspection['weather']);
        $this->assertSame('Asha Khan', $inspection['inspector_name']);
        $file = Str::after($inspection['pdf_url'], url('pdfs').'/');
        $this->assertStringStartsWith('%PDF', Storage::disk('pdfs')->get($file));
    }

    public function test_the_links_need_a_valid_signature_and_expire(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $inspection = $this->postJson('/api/site-inspections', $this->form())->json('data');

        $this->get("/api/site-inspections/{$inspection['id']}/signature")->assertForbidden();
        $this->travel(31)->minutes();
        $this->get($inspection['signature_url'])->assertForbidden();
    }

    public function test_an_edit_keeps_the_signature_unless_a_new_one_is_sent(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $id = $this->postJson('/api/site-inspections', $this->form())->json('data.id');
        $first = Storage::files('signatures');

        $edit = $this->form(['workers_on_site' => 30]);
        unset($edit['signature'], $edit['signature_strokes']);
        $this->putJson("/api/site-inspections/$id", $edit)->assertOk()->assertJsonPath('data.workers_on_site', 30);
        $this->assertSame($first, Storage::files('signatures'));

        $inspection = $this->putJson("/api/site-inspections/$id", $this->form([
            'signature' => base64_encode($this->png(40)), 'signature_strokes' => ['M1 1 L2 2'],
        ]))->assertOk()->assertJsonPath('data.signature_strokes', ['M1 1 L2 2'])->json('data');
        $this->assertCount(1, Storage::files('signatures'));
        $this->assertCount(1, Storage::disk('pdfs')->allFiles());
        $this->assertSame($this->png(40), $this->get($inspection['signature_url'])->streamedContent());
    }

    public function test_an_edit_cannot_remove_the_signature(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $id = $this->postJson('/api/site-inspections', $this->form())->json('data.id');

        $this->putJson("/api/site-inspections/$id", $this->form(['signature' => '', 'signature_strokes' => []]))
            ->assertUnprocessable()->assertJsonPath('errors.signature.0', 'Please sign before saving.');
    }

    public function test_the_dashboard_sums_up_the_users_own_inspections(): void
    {
        $this->travelTo('2026-12-30 10:00:00');
        Sanctum::actingAs(User::factory()->create());
        $this->postJson('/api/site-inspections', $this->form())->assertCreated();

        Sanctum::actingAs(User::factory()->create());
        $this->getJson('/api/dashboard')->assertOk()
            ->assertJsonPath('summary', ['total' => 0, 'this_week' => 0, 'not_safe' => 0, 'average_rating' => null])
            ->assertJsonPath('recent', []);

        $forms = [
            ['inspection_date' => '2026-12-27', 'site_name' => 'Last week', 'condition_rating' => 5],
            ['inspection_date' => '2026-12-28', 'site_name' => 'Monday', 'condition_rating' => 2],
            ['inspection_date' => '2026-12-30', 'site_name' => 'Today', 'safe_to_work' => false, 'notes' => 'Loose panel'],
            ['inspection_date' => '2026-12-01', 'site_name' => 'Oldest'],
        ];
        foreach ($forms as $form) {
            $this->postJson('/api/site-inspections', $this->form($form))->assertCreated();
        }

        $dashboard = $this->getJson('/api/dashboard')->assertOk()
            ->assertJsonPath('summary', ['total' => 4, 'this_week' => 2, 'not_safe' => 1, 'average_rating' => 3.8]);
        $this->assertSame(['Today', 'Monday', 'Last week'], $dashboard->json('recent.*.site_name'));
    }

    public function test_bad_input_is_rejected(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/site-inspections', [])->assertUnprocessable()->assertJsonValidationErrors([
            'site_name', 'inspector_name', 'inspection_date', 'inspection_type', 'workers_on_site', 'problems', 'safe_to_work', 'signature', 'signature_strokes',
        ]);
        $this->postJson('/api/site-inspections', $this->form([
            'inspection_type' => 'Other', 'inspection_time' => '25:00', 'weather' => 'Hot', 'manager_email' => 'no',
            'contact_phone' => 'call me', 'condition_rating' => 6, 'workers_on_site' => -1, 'problems' => ['Radio'], 'safe_to_work' => false,
            'signature' => base64_encode('<svg></svg>'), 'signature_strokes' => ['<script>'],
        ]))->assertUnprocessable()->assertJsonValidationErrors([
            'inspection_type', 'inspection_time', 'weather', 'manager_email', 'contact_phone', 'condition_rating',
            'workers_on_site', 'problems.0', 'notes', 'signature', 'signature_strokes.0',
        ]);
        $this->assertDatabaseCount('site_inspections', 0);
    }

    public function test_deleting_a_check_deletes_its_signature(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $id = $this->postJson('/api/site-inspections', $this->form())->json('data.id');

        $this->deleteJson("/api/site-inspections/$id")->assertNoContent();
        $this->assertDatabaseCount('site_inspections', 0);
        $this->assertSame([], Storage::files('signatures'));
        $this->assertSame([], Storage::disk('pdfs')->allFiles());
    }

    public function test_users_cannot_reach_each_others_inspections(): void
    {
        $this->getJson('/api/site-inspections')->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create());
        $id = $this->postJson('/api/site-inspections', $this->form())->json('data.id');

        Sanctum::actingAs(User::factory()->create());
        $this->getJson('/api/site-inspections')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("/api/site-inspections/$id")->assertNotFound();
        $this->putJson("/api/site-inspections/$id", $this->form())->assertNotFound();
        $this->deleteJson("/api/site-inspections/$id")->assertNotFound();
        $this->assertDatabaseCount('site_inspections', 1);
    }
}

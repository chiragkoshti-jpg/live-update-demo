<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_user_can_sign_up_and_open_the_dashboard(): void
    {
        $token = $this->postJson('/api/register', [
            'name' => 'Asha', 'email' => 'asha@example.com',
            'password' => 'password123', 'password_confirmation' => 'password123',
        ])->assertCreated()->json('token');

        $this->withToken($token)->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonPath('user.name', 'Asha')
            ->assertJsonPath('active_devices', 1);
    }

    public function test_sign_up_rejects_a_duplicate_email(): void
    {
        $user = User::factory()->create();

        $this->postJson('/api/register', [
            'name' => 'Copy', 'email' => $user->email,
            'password' => 'password123', 'password_confirmation' => 'password123',
        ])->assertUnprocessable()->assertJsonValidationErrors('email');
    }

    public function test_login_accepts_the_right_password_only(): void
    {
        $user = User::factory()->create();

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])
            ->assertOk()->assertJsonStructure(['token', 'user']);
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'wrong'])
            ->assertUnprocessable()->assertJsonValidationErrors('email');
    }

    public function test_the_dashboard_and_profile_need_a_login(): void
    {
        $this->getJson('/api/dashboard')->assertUnauthorized();
        $this->putJson('/api/profile', [])->assertUnauthorized();
    }

    public function test_a_user_can_update_their_profile_and_password(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('mobile')->plainTextToken;

        $this->withToken($token)->putJson('/api/profile', [
            'name' => 'New Name', 'email' => $user->email,
            'current_password' => 'password',
            'password' => 'newpassword', 'password_confirmation' => 'newpassword',
        ])->assertOk()->assertJsonPath('user.name', 'New Name');

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'newpassword'])->assertOk();
    }

    public function test_changing_the_password_needs_the_current_one(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('mobile')->plainTextToken;

        $this->withToken($token)->putJson('/api/profile', [
            'name' => $user->name, 'email' => $user->email,
            'password' => 'newpassword', 'password_confirmation' => 'newpassword',
        ])->assertUnprocessable()->assertJsonValidationErrors('current_password');
    }

    public function test_logout_deletes_the_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('mobile')->plainTextToken;

        $this->withToken($token)->postJson('/api/logout')->assertNoContent();
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }
}

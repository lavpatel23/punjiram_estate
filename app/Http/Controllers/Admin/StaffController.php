<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** Staff accounts and roles (super admin only). The super admin sets the password and passes it on. */
class StaffController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/staff/index', [
            'staff' => User::where('user_type', 'admin')->with('roles:id,name')->orderBy('name')->get()->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->roles->first()?->name,
                'status' => $u->status,
                'lastLoginAt' => $u->last_login_at?->toIso8601String(),
            ]),
            'roles' => User::STAFF_ROLES,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')],
            'role' => ['required', Rule::in(User::STAFF_ROLES)],
            'password' => ['required', 'confirmed', PasswordRule::min(8)],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'user_type' => 'admin',
            'status' => 'active',
        ]);
        $user->assignRole($data['role']);
        Audit::record('role_assigned', $user, null, ['role' => $data['role']]);

        return back()->with('success', "{$user->name} added. Give them the password you set — they can change it under Your account.");
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        abort_unless($user->user_type === 'admin', 404);

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'email' => ['sometimes', 'required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user)],
            'role' => ['required', Rule::in(User::STAFF_ROLES)],
            'status' => ['required', Rule::in(['active', 'suspended'])],
        ]);

        if ($user->is($request->user()) && ($data['role'] !== 'super_admin' || $data['status'] !== 'active')) {
            throw ValidationException::withMessages(['role' => "You can't remove your own super admin access."]);
        }

        $oldRole = $user->roles->first()?->name;
        $user->syncRoles([$data['role']]);

        // A changed sign-in address has to be confirmed again (email_verified_at is not fillable).
        if (isset($data['email']) && $data['email'] !== $user->email) {
            $user->email_verified_at = null;
        }

        $user->fill(['status' => $data['status'], ...array_filter([
            'name' => $data['name'] ?? null,
            'email' => $data['email'] ?? null,
        ])])->save();

        if ($oldRole !== $data['role']) {
            Audit::record('role_changed', $user, ['role' => $oldRole], ['role' => $data['role']]);
        }

        return back()->with('success', "{$user->name} updated.");
    }

    /**
     * Sets someone's password from the admin side. There is no emailed link: the super admin types
     * (or generates) the password and passes it on, and the person changes it under Your account.
     * Every other session of theirs is dropped, and the password itself is never written to the log.
     */
    public function setPassword(Request $request, User $user): RedirectResponse
    {
        abort_unless($user->user_type === 'admin', 404);

        $data = $request->validate([
            'password' => ['required', 'confirmed', PasswordRule::min(8)],
        ]);

        $user->forceFill([
            'password' => Hash::make($data['password']),
            'remember_token' => Str::random(60), // signs them out everywhere else
        ])->save();

        Audit::record('password_set_by_admin', $user);

        return back()->with('success', "Password set for {$user->name}. Give it to them directly — they can change it under Your account.");
    }
}

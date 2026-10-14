<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

/**
 * Staff roles from project requirements §3. Super admin gets everything via Gate::before.
 */
class RolesAndPermissionsSeeder extends Seeder
{
    public const PERMISSIONS = [
        'admin.access',
        'imports.run',
        'review.rera_import', 'review.rera_change', 'review.entity_match', 'review.project_content',
        'review.document', 'review.public_record', 'review.legal_case', 'review.record_response', 'review.duplicate',
        'developers.manage', 'developers.publish',
        'projects.manage', 'projects.publish',
        'records.manage',
        'documents.manage',
        'verification.manage',
        'categories.manage',
        'reference.manage', // cities, localities, amenities
        'leads.manage',
        'staff.manage',
        'audit.view',
        'settings.manage',
    ];

    public const ROLES = [
        'super_admin' => ['*'],
        'rera_reviewer' => [
            'admin.access', 'imports.run', 'review.rera_import', 'review.rera_change', 'review.entity_match',
            'review.duplicate', 'verification.manage', 'developers.manage', 'audit.view',
        ],
        'content_reviewer' => [
            'admin.access', 'review.project_content', 'review.public_record', 'review.legal_case',
            'review.record_response', 'review.duplicate', 'developers.manage', 'developers.publish',
            'projects.manage', 'projects.publish', 'records.manage', 'verification.manage', 'categories.manage', 'reference.manage',
        ],
        'document_reviewer' => ['admin.access', 'review.document', 'documents.manage'],
        // Adds developers and projects by hand from RERA paperwork. Never publishes, never reviews.
        'data_entry' => ['admin.access', 'developers.manage', 'projects.manage', 'records.manage'],
        'lead_manager' => ['admin.access', 'leads.manage'],
    ];

    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        foreach (self::PERMISSIONS as $name) {
            Permission::findOrCreate($name, 'web');
        }

        foreach (self::ROLES as $role => $permissions) {
            $model = Role::findOrCreate($role, 'web');
            $model->syncPermissions($permissions === ['*'] ? self::PERMISSIONS : $permissions);
        }
    }
}

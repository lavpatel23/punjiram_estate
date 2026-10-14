<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Developers\BrandMapper;
use App\Http\Controllers\Controller;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/** Link a RERA legal entity to an existing developer brand, or create the brand. */
class EntityBrandController extends Controller
{
    public function store(Request $request, DeveloperEntity $entity, BrandMapper $mapper): RedirectResponse
    {
        $data = $request->validate([
            'developer_id' => ['nullable', 'integer', 'exists:developers,id', 'required_without:new_brand_name'],
            'new_brand_name' => ['nullable', 'string', 'min:2', 'max:200', 'required_without:developer_id'],
        ]);

        $developer = isset($data['developer_id'])
            ? Developer::findOrFail($data['developer_id'])
            : $mapper->createBrand($data['new_brand_name'], $request->user());

        $mapper->map($entity, $developer, $request->user());

        return back()->with('success', "{$entity->legal_name} is now part of {$developer->brand_name}.");
    }
}

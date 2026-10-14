<?php

namespace App\Http\Controllers\Web;

use App\Domain\Projects\SearchQuery;
use App\Enums\PublishState;
use App\Http\Controllers\Controller;
use App\Models\Developer;
use App\Models\SavedItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/** Save / unsave a project or developer to the buyer's account. */
class SavedController extends Controller
{
    public function toggle(Request $request, string $type, string $slug): RedirectResponse
    {
        [$morph, $id] = match ($type) {
            'projects' => ['project', SearchQuery::visible()->where('projects.slug', $slug)->value('projects.id')],
            'developers' => ['developer', Developer::where('slug', $slug)->where('publish_state', PublishState::Published)->value('id')],
            default => abort(404),
        };
        abort_unless($id, 404);

        $existing = SavedItem::where('user_id', $request->user()->id)->where('saveable_type', $morph)->where('saveable_id', $id)->first();

        if ($existing) {
            $existing->delete();

            return back()->with('success', 'Removed from your saved list.');
        }

        SavedItem::create(['user_id' => $request->user()->id, 'saveable_type' => $morph, 'saveable_id' => $id]);

        return back()->with('success', 'Saved to your account.');
    }
}

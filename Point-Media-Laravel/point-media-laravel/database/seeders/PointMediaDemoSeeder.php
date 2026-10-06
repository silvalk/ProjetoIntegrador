<?php

namespace Database\Seeders;

use App\Models\Job;
use App\Models\PlatformSetting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class PointMediaDemoSeeder extends Seeder
{
    public function run(): void
    {
        $administrador = User::where('email', Str::lower(config('pointmedia.admin_email')))->first();
        PlatformSetting::firstOrCreate(['id' => 1], [...config('pointmedia.settings'), 'updatedByUserId' => $administrador?->id]);
        foreach (File::json(database_path('seeders/data/jobs.json')) as $vaga) {
            Job::firstOrCreate(['slug' => Str::slug($vaga['title'])], [
                ...$vaga, 'createdByUserId' => $administrador?->id, 'publishedAt' => now(),
            ]);
        }
    }
}

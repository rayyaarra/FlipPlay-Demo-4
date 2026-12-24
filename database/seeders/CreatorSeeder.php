<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        $creator = User::firstOrCreate(
            ['email' => 'creator@flipplay.com'],
            [
                'name' => 'Creator FlipPlay',
                'password' => Hash::make('creator123'),
            ]
        );

        $creator->role = 'creator';
        $creator->save();
    }
}
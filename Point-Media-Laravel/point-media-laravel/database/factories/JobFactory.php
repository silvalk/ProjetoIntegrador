<?php

namespace Database\Factories;

use App\Models\Job;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Job> */
class JobFactory extends Factory
{
    protected $model = Job::class;

    public function definition(): array
    {
        return [
            'slug' => fake()->unique()->slug(), 'title' => 'Pessoa Desenvolvedora Laravel',
            'department' => 'Tecnologia', 'location' => 'Tatuí, SP',
            'workplaceType' => 'remote', 'employmentType' => 'full_time', 'level' => 'Pleno',
            'salaryRange' => 'R$ 5.000 a R$ 8.000',
            'description' => 'Desenvolvimento e manutenção de aplicações Laravel com qualidade e segurança.',
            'requirements' => 'Experiência com PHP, Laravel e bancos de dados.', 'benefits' => 'Horário flexível.',
            'status' => 'published', 'publishedAt' => now(),
        ];
    }
}

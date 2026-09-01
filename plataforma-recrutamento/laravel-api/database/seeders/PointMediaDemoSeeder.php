<?php

namespace Database\Seeders;

use App\Models\Job;
use Illuminate\Database\Seeder;

class PointMediaDemoSeeder extends Seeder
{
    /**
     * `updateOrCreate` permite executar este seeder mais de uma vez sem duplicar vagas.
     * O autor fica nulo porque são oportunidades de demonstração do sistema, não de uma conta.
     */
    public function run(): void
    {
        $jobs = [
            [
                'slug' => 'pessoa-desenvolvedora-front-end',
                'title' => 'Pessoa Desenvolvedora Front-end',
                'department' => 'Tecnologia',
                'location' => 'São Paulo, SP',
                'workplaceType' => 'hybrid',
                'employmentType' => 'full_time',
                'level' => 'Pleno',
                'salaryRange' => 'R$ 7.000 a R$ 10.000',
                'description' => 'Atuação na construção de produtos digitais com impacto mensurável.',
                'requirements' => 'Experiência com React, TypeScript e práticas de acessibilidade.',
                'benefits' => 'Modelo híbrido\nPlano de desenvolvimento',
            ],
            [
                'slug' => 'pessoa-desenvolvedora-back-end',
                'title' => 'Pessoa Desenvolvedora Back-end',
                'department' => 'Tecnologia',
                'location' => 'Remoto',
                'workplaceType' => 'remote',
                'employmentType' => 'full_time',
                'level' => 'Pleno',
                'salaryRange' => 'R$ 8.000 a R$ 12.000',
                'description' => 'Desenvolvimento de APIs e serviços confiáveis para produtos digitais.',
                'requirements' => 'Experiência com Node.js, bancos relacionais e testes automatizados.',
                'benefits' => 'Trabalho remoto\nHorários flexíveis',
            ],
            [
                'slug' => 'pessoa-desenvolvedora-full-stack',
                'title' => 'Pessoa Desenvolvedora Full Stack',
                'department' => 'Tecnologia',
                'location' => 'Rio de Janeiro, RJ',
                'workplaceType' => 'hybrid',
                'employmentType' => 'full_time',
                'level' => 'Sênior',
                'salaryRange' => 'R$ 11.000 a R$ 16.000',
                'description' => 'Construção ponta a ponta de experiências digitais para marcas parceiras.',
                'requirements' => 'Domínio de TypeScript, React, APIs e modelagem de dados.',
                'benefits' => 'Modelo híbrido\nParticipação em projetos variados',
            ],
            [
                'slug' => 'pessoa-desenvolvedora-mobile',
                'title' => 'Pessoa Desenvolvedora Mobile',
                'department' => 'Tecnologia',
                'location' => 'Remoto',
                'workplaceType' => 'remote',
                'employmentType' => 'contract',
                'level' => 'Pleno',
                'salaryRange' => 'A combinar',
                'description' => 'Criação e evolução de aplicativos com foco em usabilidade e performance.',
                'requirements' => 'Experiência com React Native, Expo e integração com APIs.',
                'benefits' => 'Projeto por contrato\nEquipe multidisciplinar',
            ],
            [
                'slug' => 'pessoa-analista-de-dados',
                'title' => 'Pessoa Analista de Dados',
                'department' => 'Dados e estratégia',
                'location' => 'São Paulo, SP',
                'workplaceType' => 'onsite',
                'employmentType' => 'full_time',
                'level' => 'Júnior',
                'salaryRange' => 'R$ 4.500 a R$ 6.500',
                'description' => 'Transformação de dados em recomendações claras para decisões de negócio.',
                'requirements' => 'Conhecimento de SQL, planilhas e visualização de indicadores.',
                'benefits' => 'Trilha de desenvolvimento\nAmbiente colaborativo',
            ],
            [
                'slug' => 'pessoa-product-designer',
                'title' => 'Pessoa Product Designer',
                'department' => 'Design',
                'location' => 'Belo Horizonte, MG',
                'workplaceType' => 'hybrid',
                'employmentType' => 'full_time',
                'level' => 'Pleno',
                'salaryRange' => 'R$ 7.000 a R$ 11.000',
                'description' => 'Pesquisa, prototipação e desenho de experiências digitais relevantes.',
                'requirements' => 'Experiência com Figma, design systems e descoberta de produto.',
                'benefits' => 'Modelo híbrido\nAutonomia para propor',
            ],
            [
                'slug' => 'pessoa-coordenadora-de-projetos',
                'title' => 'Pessoa Coordenadora de Projetos',
                'department' => 'Operações',
                'location' => 'São Paulo, SP',
                'workplaceType' => 'hybrid',
                'employmentType' => 'full_time',
                'level' => 'Sênior',
                'salaryRange' => 'R$ 9.000 a R$ 13.000',
                'description' => 'Organização de times e entregas para projetos de comunicação e tecnologia.',
                'requirements' => 'Experiência com gestão de projetos, comunicação e priorização.',
                'benefits' => 'Modelo híbrido\nContato com diferentes áreas',
            ],
        ];

        foreach ($jobs as $job) {
            Job::query()->updateOrCreate(
                ['slug' => $job['slug']],
                [...$job, 'status' => 'published', 'publishedAt' => now(), 'closedAt' => null, 'createdByUserId' => null],
            );
        }
    }
}

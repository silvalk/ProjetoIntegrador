<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Mantém o Laravel alinhado ao banco existente do projeto.
     * Cada tabela só é criada em instalações novas; no banco hospedado, as tabelas já existem.
     */
    public function up(): void
    {
        if (! Schema::hasTable('jobs')) {
            Schema::create('jobs', function (Blueprint $table) {
                $table->id();
                $table->string('slug', 190)->unique();
                $table->string('title', 160);
                $table->string('department', 100);
                $table->string('location', 120);
                $table->enum('workplaceType', ['remote', 'hybrid', 'onsite']);
                $table->enum('employmentType', ['full_time', 'contract', 'internship', 'freelance']);
                $table->string('level', 60);
                $table->string('salaryRange', 100)->nullable();
                $table->text('description');
                $table->text('requirements');
                $table->text('benefits')->nullable();
                $table->enum('status', ['draft', 'published', 'paused', 'closed'])->default('draft');
                $table->dateTime('publishedAt')->nullable();
                $table->dateTime('closedAt')->nullable();
                $table->unsignedBigInteger('createdByUserId')->nullable();
                $table->timestamp('createdAt')->useCurrent();
                $table->timestamp('updatedAt')->useCurrent()->useCurrentOnUpdate();
            });
        }

        if (! Schema::hasTable('candidates')) {
            Schema::create('candidates', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('userId')->unique();
                $table->string('fullName', 180);
                $table->string('email', 320);
                $table->string('phone', 40);
                $table->string('city', 100);
                $table->string('state', 100);
                $table->string('professionalArea', 120);
                $table->integer('yearsExperience');
                $table->text('skills');
                $table->string('portfolioUrl', 500)->nullable();
                $table->string('linkedinUrl', 500)->nullable();
                $table->string('availability', 120);
                $table->text('education')->nullable();
                $table->text('courses')->nullable();
                $table->text('presentation');
                $table->timestamp('createdAt')->useCurrent();
                $table->timestamp('updatedAt')->useCurrent()->useCurrentOnUpdate();
            });
        }

        if (! Schema::hasTable('applications')) {
            Schema::create('applications', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('jobId');
                $table->unsignedBigInteger('candidateId');
                $table->enum('status', ['received', 'screening', 'interview', 'offer', 'hired', 'rejected', 'withdrawn'])->default('received');
                $table->string('currentStage', 100)->default('Recebida');
                $table->string('resumeKey', 500);
                $table->string('resumeOriginalName', 180);
                $table->string('resumeMimeType', 150);
                $table->integer('resumeSize');
                $table->timestamp('submittedAt')->useCurrent();
                $table->timestamp('updatedAt')->useCurrent()->useCurrentOnUpdate();
                $table->unique(['jobId', 'candidateId']);
            });
        }

        if (! Schema::hasTable('applicationHistory')) {
            Schema::create('applicationHistory', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('applicationId');
                $table->enum('status', ['received', 'screening', 'interview', 'offer', 'hired', 'rejected', 'withdrawn']);
                $table->text('note');
                $table->unsignedBigInteger('changedByUserId');
                $table->timestamp('createdAt')->useCurrent();
            });
        }

        if (! Schema::hasTable('platformSettings')) {
            Schema::create('platformSettings', function (Blueprint $table) {
                $table->id();
                $table->string('companyName', 120);
                $table->string('tagline', 240);
                $table->text('about')->nullable();
                $table->string('website', 500)->nullable();
                $table->string('contactEmail', 320)->nullable();
                $table->string('contactPhone', 40)->nullable();
                $table->string('address', 320)->nullable();
                $table->string('privacyUrl', 500)->nullable();
                $table->boolean('applicationNotificationsEnabled')->default(true);
                $table->unsignedBigInteger('updatedByUserId');
                $table->timestamp('updatedAt')->useCurrent()->useCurrentOnUpdate();
            });
        }
    }

    public function down(): void
    {
        // O banco pode ser compartilhado com o app principal; não removemos tabelas automaticamente.
    }
};

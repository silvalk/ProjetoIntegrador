<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jobs', function (Blueprint $tabela) {
            $tabela->id();
            $tabela->string('slug', 190)->unique();
            $tabela->string('title', 160);
            $tabela->string('department', 100);
            $tabela->string('location', 120);
            $tabela->enum('workplaceType', ['remote', 'hybrid', 'onsite']);
            $tabela->enum('employmentType', ['full_time', 'contract', 'internship', 'freelance']);
            $tabela->string('level', 60);
            $tabela->string('salaryRange', 100)->nullable();
            $tabela->text('description');
            $tabela->text('requirements');
            $tabela->text('benefits')->nullable();
            $tabela->enum('status', ['draft', 'published', 'paused', 'closed'])->default('draft');
            $tabela->dateTime('publishedAt')->nullable();
            $tabela->dateTime('closedAt')->nullable();
            $tabela->foreignId('createdByUserId')->nullable()->constrained('users')->nullOnDelete();
            $tabela->timestamp('createdAt')->useCurrent();
            $tabela->timestamp('updatedAt')->useCurrent();
            $tabela->index(['status', 'publishedAt']);
        });
        Schema::create('candidates', function (Blueprint $tabela) {
            $tabela->id();
            $tabela->foreignId('userId')->unique()->constrained('users')->cascadeOnDelete();
            $tabela->string('fullName', 180);
            $tabela->string('email', 255);
            $tabela->string('phone', 40);
            $tabela->string('city', 100);
            $tabela->string('state', 100);
            $tabela->string('professionalArea', 120);
            $tabela->unsignedInteger('yearsExperience');
            $tabela->text('skills');
            $tabela->string('portfolioUrl', 500)->nullable();
            $tabela->string('linkedinUrl', 500)->nullable();
            $tabela->string('availability', 120);
            $tabela->text('education')->nullable();
            $tabela->text('courses')->nullable();
            $tabela->text('presentation');
            $tabela->timestamp('createdAt')->useCurrent();
            $tabela->timestamp('updatedAt')->useCurrent();
        });
        Schema::create('applications', function (Blueprint $tabela) {
            $tabela->id();
            $tabela->foreignId('jobId')->constrained('jobs')->restrictOnDelete();
            $tabela->foreignId('candidateId')->constrained('candidates')->cascadeOnDelete();
            $tabela->enum('status', ['received', 'screening', 'interview', 'offer', 'hired', 'rejected', 'withdrawn'])->default('received');
            $tabela->string('currentStage', 100)->default('Recebida');
            $tabela->string('resumeKey', 500);
            $tabela->string('resumeOriginalName', 180);
            $tabela->string('resumeMimeType', 150);
            $tabela->unsignedInteger('resumeSize');
            $tabela->timestamp('submittedAt')->useCurrent();
            $tabela->timestamp('updatedAt')->useCurrent();
            $tabela->unique(['jobId', 'candidateId']);
            $tabela->index(['status', 'submittedAt']);
        });
        Schema::create('applicationHistory', function (Blueprint $tabela) {
            $tabela->id();
            $tabela->foreignId('applicationId')->constrained('applications')->cascadeOnDelete();
            $tabela->enum('status', ['received', 'screening', 'interview', 'offer', 'hired', 'rejected', 'withdrawn']);
            $tabela->text('note');
            $tabela->foreignId('changedByUserId')->nullable()->constrained('users')->nullOnDelete();
            $tabela->timestamp('createdAt')->useCurrent();
        });
        Schema::create('platformSettings', function (Blueprint $tabela) {
            $tabela->id();
            $tabela->string('companyName', 120);
            $tabela->string('tagline', 240);
            $tabela->text('about')->nullable();
            $tabela->string('website', 500)->nullable();
            $tabela->string('contactEmail', 255)->nullable();
            $tabela->string('contactPhone', 40)->nullable();
            $tabela->string('address', 320)->nullable();
            $tabela->string('privacyUrl', 500)->nullable();
            $tabela->boolean('applicationNotificationsEnabled')->default(true);
            $tabela->foreignId('updatedByUserId')->nullable()->constrained('users')->nullOnDelete();
            $tabela->timestamp('updatedAt')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('platformSettings');
        Schema::dropIfExists('applicationHistory');
        Schema::dropIfExists('applications');
        Schema::dropIfExists('candidates');
        Schema::dropIfExists('jobs');
    }
};

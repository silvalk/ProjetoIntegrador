<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class JobRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'admin';
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'min:3', 'max:160'],
            'department' => ['required', 'string', 'min:2', 'max:100'],
            'location' => ['required', 'string', 'min:2', 'max:120'],
            'workplaceType' => ['required', Rule::in(['remote', 'hybrid', 'onsite'])],
            'employmentType' => ['required', Rule::in(['full_time', 'contract', 'internship', 'freelance'])],
            'level' => ['required', 'string', 'min:2', 'max:60'],
            'salaryRange' => ['nullable', 'string', 'max:100'],
            'description' => ['required', 'string', 'min:20', 'max:12000'],
            'requirements' => ['required', 'string', 'min:10', 'max:8000'],
            'benefits' => ['nullable', 'string', 'max:8000'],
            'status' => ['required', Rule::in(['draft', 'published', 'paused', 'closed'])],
        ];
    }
}

<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ApplicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'jobId' => ['required', 'integer', 'min:1'],
            'fullName' => ['required', 'string', 'min:3', 'max:180'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'min:8', 'max:40'],
            'city' => ['required', 'string', 'min:2', 'max:100'],
            'state' => ['required', 'string', 'min:2', 'max:100'],
            'professionalArea' => ['required', 'string', 'min:2', 'max:120'],
            'yearsExperience' => ['required', 'integer', 'min:0', 'max:60'],
            'skills' => ['required', 'string', 'min:2', 'max:1000'],
            'portfolioUrl' => ['nullable', 'url:http,https', 'max:500'],
            'linkedinUrl' => ['nullable', 'url:http,https', 'max:500'],
            'availability' => ['required', 'string', 'min:2', 'max:120'],
            'education' => ['nullable', 'string', 'max:1000'],
            'courses' => ['nullable', 'string', 'max:1000'],
            'presentation' => ['required', 'string', 'min:20', 'max:5000'],
            'resume' => ['required', 'array:name,mimeType,size,base64'],
            'resume.name' => ['required', 'string', 'min:3', 'max:180'],
            'resume.mimeType' => ['required', Rule::in(['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])],
            'resume.size' => ['required', 'integer', 'min:1', 'max:5242880'],
            'resume.base64' => ['required', 'string', 'max:6990508'],
        ];
    }
}

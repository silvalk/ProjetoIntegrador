<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'admin';
    }

    public function rules(): array
    {
        return [
            'companyName' => ['required', 'string', 'min:2', 'max:120'],
            'tagline' => ['required', 'string', 'min:10', 'max:240'],
            'about' => ['nullable', 'string', 'max:3000'],
            'website' => ['nullable', 'url:http,https', 'max:500'],
            'contactEmail' => ['nullable', 'email', 'max:255'],
            'contactPhone' => ['nullable', 'string', 'max:40'],
            'address' => ['nullable', 'string', 'max:320'],
            'privacyUrl' => ['nullable', 'url:http,https', 'max:500'],
            'applicationNotificationsEnabled' => ['required', 'boolean'],
        ];
    }
}

<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PhotoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'photo' => ['required', 'array:name,mimeType,size,base64'],
            'photo.name' => ['required', 'string', 'max:180'],
            'photo.mimeType' => ['required', Rule::in(['image/jpeg', 'image/png', 'image/webp'])],
            'photo.size' => ['required', 'integer', 'min:1', 'max:2097152'],
            'photo.base64' => ['required', 'string', 'max:2796204'],
        ];
    }
}

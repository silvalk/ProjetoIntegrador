<?php

namespace App\Http\Requests;

class ProfileRequest extends ApplicationRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'user';
    }

    public function rules(): array
    {
        $regras = parent::rules();
        unset($regras['jobId']);
        $regras['resume'] = ['sometimes', 'array:name,mimeType,size,base64'];
        foreach (['name', 'mimeType', 'size', 'base64'] as $campo) {
            array_unshift($regras['resume.'.$campo], 'exclude_without:resume');
        }

        return $regras;
    }
}

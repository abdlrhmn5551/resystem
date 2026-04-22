<?php

namespace App\Http\Requests\API;

use Illuminate\Foundation\Http\FormRequest;

class EmployeeRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isUpdate = $this->isMethod('PUT') || $this->isMethod('PATCH');

        return [
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . ($isUpdate ? $this->route('employee') : 'NULL') . ',id',
            'password' => ($isUpdate ? 'nullable' : 'required') . '|string|min:8',
            'role' => 'required|string|in:admin,cashier,waiter,manager,cook',
            'status' => 'string|in:active,inactive',
        ];
    }
}

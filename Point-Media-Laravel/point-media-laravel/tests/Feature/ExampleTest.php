<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_pagina_inicial_carrega_sem_erro(): void
    {
        $resposta = $this->get('/');

        $resposta->assertStatus(200);
    }
}

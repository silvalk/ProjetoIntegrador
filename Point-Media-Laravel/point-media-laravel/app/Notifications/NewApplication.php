<?php

namespace App\Notifications;

use App\Models\Application;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NewApplication extends Notification
{
    public function __construct(public Application $candidatura) {}

    public function via(object $destinatario): array
    {
        return ['mail'];
    }

    public function toMail(object $destinatario): MailMessage
    {
        return (new MailMessage)
            ->subject('Nova candidatura recebida — Point Media')
            ->greeting('Nova candidatura')
            ->line($this->candidatura->candidate->fullName.' se candidatou à vaga '.$this->candidatura->job->title.'.')
            ->action('Ver candidatura', url('/admin/candidatos?jobId='.$this->candidatura->jobId));
    }
}

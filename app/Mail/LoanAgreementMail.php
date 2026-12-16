<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class LoanAgreementMail extends Mailable
{
    use Queueable, SerializesModels;

    public array $data;

    public function __construct(array $data)
    {
        $this->data = $data;
    }

    public function envelope(): Envelope
    {
        $vehicle = trim(
            ($this->data['year'] ?? '') . ' ' .
                ($this->data['carName'] ?? '') . ' ' .
                ($this->data['model'] ?? '')
        );

        return new Envelope(
            subject: 'Action Required: Sign Your Vehicle Purchase Agreement - ' . ($vehicle ?: ($this->data['carId'] ?? '')),
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.loan-agreement',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}

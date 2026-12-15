<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class DocumentRequestMail extends Mailable
{
    use Queueable, SerializesModels;

    public array $data;

    /**
     * Create a new message instance.
     */
    public function __construct(array $data)
    {
        $this->data = $data;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        $subjectText = $this->data['subject'] ?? 'Document Request';

        return new Envelope(
            subject: 'Required Action: Document request from Wright Finder Motors - ' . $subjectText,
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.document-request',
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        $attachments = [];
        $adminFiles = $this->data['adminFiles'] ?? [];

        if (is_array($adminFiles)) {
            foreach ($adminFiles as $file) {
                $b64 = $file['data'] ?? $file['base64'] ?? null;
                $name = $file['name'] ?? null;
                $mimeType = $file['mimeType'] ?? $file['type'] ?? 'application/octet-stream';

                if ($b64 && $name) {
                    $attachments[] = Attachment::fromData(
                        fn() => base64_decode($b64),
                        $name
                    )->withMime($mimeType);
                }
            }
        }

        return $attachments;
    }
}

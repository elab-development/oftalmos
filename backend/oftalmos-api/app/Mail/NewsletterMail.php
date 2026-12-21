<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;

class NewsletterMail extends Mailable
{
    public function __construct(public string $title, public string $text)
    {
    }

    public function build()
    {
        return $this->subject($this->title)->view('newsletter');
    }
}

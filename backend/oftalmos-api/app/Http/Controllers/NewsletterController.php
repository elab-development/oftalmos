<?php

namespace App\Http\Controllers;

use App\Mail\NewsletterMail;
use App\Models\NewsletterSubscriber;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class NewsletterController extends Controller
{
    public function subscribe(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email|max:255|unique:newsletter_subscribers,email',
            'audience' => 'required|in:mladi,roditelji,stariji',
            'privacy_accepted' => 'accepted',
        ], [
            'required' => 'Polje je obavezno.',
            'email.email' => 'E-mail adresa nije ispravna.',
            'email.unique' => 'Ova e-mail adresa je već prijavljena.',
            'privacy_accepted.accepted' => 'Potrebno je prihvatiti politiku privatnosti.',
        ]);

        NewsletterSubscriber::create([
            'email' => $data['email'],
            'audience' => $data['audience'],
        ]);

        return response()->json(['message' => 'Uspešno ste se prijavili na newsletter.'], 201);
    }

    public function index()
    {
        return response()->json(NewsletterSubscriber::latest()->get());
    }

    public function destroy(NewsletterSubscriber $subscriber)
    {
        $subscriber->delete();

        return response()->json(['message' => 'Prijava na newsletter je obrisana.']);
    }

    public function send(Request $request)
    {
        $data = $request->validate([
            'audience' => 'required|in:mladi,roditelji,stariji',
            'subject' => 'required|string|max:150',
            'text' => 'required|string|max:5000',
        ], [
            'required' => 'Polje je obavezno.',
        ]);

        $subscribers = NewsletterSubscriber::where('audience', $data['audience'])->get();

        if ($subscribers->isEmpty()) {
            return response()->json(['message' => 'Nema prijavljenih u ovoj grupi.'], 409);
        }

        foreach ($subscribers as $subscriber) {
            Mail::to($subscriber->email)->send(new NewsletterMail($data['subject'], $data['text']));
        }

        return response()->json(['message' => 'Newsletter je poslat. Broj primalaca: '.$subscribers->count()]);
    }
}

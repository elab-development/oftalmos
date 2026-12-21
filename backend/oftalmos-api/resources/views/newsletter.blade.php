<!DOCTYPE html>
<html lang="sr">
<head>
    <meta charset="utf-8">
    <title>{{ $title }}</title>
</head>
<body style="margin: 0; padding: 24px; background: #f5f5f4; font-family: Arial, sans-serif; color: #0f172a;">
    <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden;">
        <div style="background: #134e4a; color: #ffffff; padding: 24px;">
            <strong style="font-size: 22px;">Oftalmos</strong><br>
            Ordinacija i optika
        </div>
        <div style="padding: 24px; font-size: 16px; line-height: 1.6;">
            <h1 style="font-size: 22px; margin-top: 0;">{{ $title }}</h1>
            <p>{!! nl2br(e($text)) !!}</p>
            <a href="{{ config('cors.allowed_origins')[0] }}" style="display: inline-block; background: #134e4a; color: #ffffff; padding: 12px 24px; border-radius: 24px; text-decoration: none;">Poseti sajt</a>
        </div>
        <div style="padding: 16px 24px; background: #fafaf9; font-size: 12px; color: #57534e;">
            Vojvode Bojovića 16, Paraćin. Radno vreme: pon–pet, 08:00–13:00.<br>
            Ako ne želite više da primate newsletter, odgovorite na ovaj e-mail.
        </div>
    </div>
</body>
</html>

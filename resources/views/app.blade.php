<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title inertia>{{ $seo['title'] ?? config('app.name', 'Wright Finder Motors') }}</title>
        <meta name="description" content="{{ $seo['description'] ?? 'Wright Finder Motors — Buy certified used vehicles, rent quality cars, and book trusted auto repair and maintenance services.' }}" head-key="description">
        <link rel="canonical" href="{{ $seo['canonical'] ?? url()->current() }}" head-key="canonical">
        @if (!empty($seo['jsonLd']))
            <script type="application/ld+json">{!! json_encode($seo['jsonLd'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
        @endif

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet">
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/Pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
        <noscript>
            <footer>
                <p>Wright Finder Motors — Dayton, OH, United States</p>
                <a href="tel:+19374754737">+1-937-475-4737</a>
                <a href="mailto:contact@wrightfindermotors.com">contact@wrightfindermotors.com</a>
            </footer>
        </noscript>
    </body>
</html>

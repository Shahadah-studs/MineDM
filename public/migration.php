<?php
// 1. Dynamic PHP Variables & Configuration
$appName = "MineDM";
$oldVersion = "v0.5.0";
$newVersion = "v0.5.1";
$targetUrl = "https://minedm.duckdns.org";
$autoRedirectSeconds = 10; // Set to 0 to disable auto-redirect
$isMaintenance = false;    // Set to true if the site is temporarily down

// Optional: Send a 503 status header during active maintenance
if ($isMaintenance) {
    header("HTTP/1.1 503 Service Temporarily Unavailable");
    header("Retry-After: 3600");
}

// Dynamic changelog items rendered via PHP loop
$changelog = [
    "Faster message delivery and smoother channel switching",
    "Updated Minecraft server status badges and player avatars",
    "Squashed voice & direct message notification bugs",
    "Migrated to upgraded infrastructure on DuckDNS"
];

// Current server time (formatted via PHP)
$serverTime = date("F j, Y \a\t g:i A T");
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <?php if ($autoRedirectSeconds > 0): ?>
        <meta http-equiv="refresh" content="<?= (int)$autoRedirectSeconds ?>;url=<?= htmlspecialchars($targetUrl) ?>">
    <?php endif; ?>
    <title><?= htmlspecialchars($appName) ?> — Moving to <?= htmlspecialchars($newVersion) ?></title>
    <style>
        :root {
            --bg-dark: #1e1f22;
            --card-bg: #2b2d31;
            --blurple: #5865f2;
            --blurple-hover: #4752c4;
            --mc-green: #3ba55c;
            --text-main: #f2f3f5;
            --text-muted: #b5bac1;
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: var(--bg-dark);
            color: var(--text-main);
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            padding: 20px;
        }
        .card {
            background-color: var(--card-bg);
            border-radius: 12px;
            max-width: 520px;
            width: 100%;
            padding: 32px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
            border-top: 4px solid var(--mc-green);
        }
        .badge {
            display: inline-block;
            background-color: rgba(59, 165, 92, 0.15);
            color: var(--mc-green);
            font-weight: 700;
            font-size: 0.85rem;
            padding: 4px 10px;
            border-radius: 6px;
            margin-bottom: 14px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        h1 {
            font-size: 1.75rem;
            margin-bottom: 10px;
        }
        p {
            color: var(--text-muted);
            line-height: 1.6;
            margin-bottom: 20px;
        }
        .changelog {
            background-color: var(--bg-dark);
            border-radius: 8px;
            padding: 16px 20px;
            margin-bottom: 24px;
        }
        .changelog h2 {
            font-size: 0.9rem;
            text-transform: uppercase;
            color: var(--text-muted);
            margin-bottom: 10px;
            letter-spacing: 0.5px;
        }
        .changelog ul {
            list-style-position: inside;
            color: var(--text-main);
            font-size: 0.95rem;
        }
        .changelog li {
            margin-bottom: 6px;
        }
        .btn {
            display: block;
            width: 100%;
            text-align: center;
            background-color: var(--blurple);
            color: #fff;
            text-decoration: none;
            font-weight: 600;
            padding: 14px;
            border-radius: 8px;
            transition: background-color 0.2s ease;
        }
        .btn:hover {
            background-color: var(--blurple-hover);
        }
        .footer {
            margin-top: 20px;
            font-size: 0.8rem;
            color: var(--text-muted);
            text-align: center;
        }
    </style>
</head>
<body>
    <div class="card">
        <span class="badge">Upgrade in Progress • <?= htmlspecialchars($newVersion) ?></span>
        <h1><?= htmlspecialchars($appName) ?> is moving to <?= htmlspecialchars($newVersion) ?>!</h1>
        <p>
            We are upgrading from <strong><?= htmlspecialchars($oldVersion) ?></strong> to give the Minecraft community a smoother chat experience. 
            Visit our main hub for live updates and access.
        </p>

        <div class="changelog">
            <h2>What's New in <?= htmlspecialchars($newVersion) ?></h2>
            <ul>
                <?php foreach ($changelog as $item): ?>
                    <li><?= htmlspecialchars($item) ?></li>
                <?php endforeach; ?>
            </ul>
        </div>

        <a href="<?= htmlspecialchars($targetUrl) ?>" class="btn">
            Visit <?= htmlspecialchars($appName) ?> (minedm.duckdns.org) &rarr;
        </a>

        <div class="footer">
            <?php if ($autoRedirectSeconds > 0): ?>
                Redirecting automatically in <span id="timer"><?= (int)$autoRedirectSeconds ?></span> seconds...<br>
            <?php endif; ?>
            Server Status Checked: <?= htmlspecialchars($serverTime) ?>
        </div>
    </div>

    <?php if ($autoRedirectSeconds > 0): ?>
    <script>
        let seconds = <?= (int)$autoRedirectSeconds ?>;
        const timerEl = document.getElementById('timer');
        const interval = setInterval(() => {
            seconds--;
            if (timerEl && seconds >= 0) timerEl.textContent = seconds;
            if (seconds <= 0) clearInterval(interval);
        }, 1000);
    </script>
    <?php endif; ?>
</body>
</html>

<?php
require __DIR__ . '/_boot.php';
guard(function () {
    $m = only(['GET', 'POST']);
    ensure_boveda();
    if ($m === 'GET') {
        // la mejor marca (más combinaciones) de cada nombre; las 10 mejores
        $rows = q('SELECT name, n, created FROM boveda ORDER BY n DESC, id ASC LIMIT 400')->fetchAll(); $seen = []; $out = [];
        foreach ($rows as $r) { $k = mb_strtolower($r['name']); if (isset($seen[$k])) continue; $seen[$k] = 1; $out[] = ['name' => $r['name'], 'n' => (int)$r['n'], 't' => (int)$r['created'] * 1000]; if (count($out) >= 10) break; }
        json_out(['items' => $out]);
    }
    $b = read_json();
    if (!empty($b['web'])) json_out(['ok' => true]); // trampa para bots
    $name = clean_text($b['name'] ?? '', 24);
    $n = (int)($b['n'] ?? 0);
    if (mb_strlen($name) < 2) json_out(['error' => 'nombre'], 422);
    if ($n < 1 || $n > 100) json_out(['error' => 'marca'], 422); // el juego llega hasta 100 combinaciones
    if (!rate_ok('vault', 10, 3600)) json_out(['error' => 'limite'], 429);
    q('INSERT INTO boveda (name, n, created, ip_hash) VALUES (?, ?, ?, ?)', [$name, $n, time(), ip_hash()]);
    json_out(['ok' => true]);
});

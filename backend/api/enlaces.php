<?php
require __DIR__ . '/_boot.php';
guard(function () {
    $m = only(['GET', 'POST']);
    ensure_enlaces();
    if ($m === 'GET') {
        // un tiempo (el mejor) por nombre, los 10 más rápidos
        $rows = q('SELECT name, ms, created FROM enlaces ORDER BY ms ASC, id ASC LIMIT 400')->fetchAll(); $seen = []; $out = [];
        foreach ($rows as $r) { $k = mb_strtolower($r['name']); if (isset($seen[$k])) continue; $seen[$k] = 1; $out[] = ['name' => $r['name'], 'ms' => (int)$r['ms'], 't' => (int)$r['created'] * 1000]; if (count($out) >= 10) break; }
        json_out(['items' => $out]);
    }
    $b = read_json();
    if (!empty($b['web'])) json_out(['ok' => true]); // trampa para bots
    $name = clean_text($b['name'] ?? '', 24);
    $ms = (int)($b['ms'] ?? 0);
    if (mb_strlen($name) < 2) json_out(['error' => 'nombre'], 422);
    if ($ms < 12000 || $ms > 600000) json_out(['error' => 'tiempo'], 422); // 20 eslabones no se juntan en menos de 12 s
    if (!rate_ok('links', 8, 3600)) json_out(['error' => 'limite'], 429);
    q('INSERT INTO enlaces (name, ms, created, ip_hash) VALUES (?, ?, ?, ?)', [$name, $ms, time(), ip_hash()]);
    json_out(['ok' => true]);
});

<?php
require __DIR__ . '/_boot.php';
guard(function () {
    $m = only(['GET', 'POST']);
    ensure_ranking_ms();
    if ($m === 'GET') {
        // los 10 mejores tiempos juntando las hojas (uno por nombre, solo nombres aprobados)
        $rows = q("SELECT name, MIN(ms) AS ms, MAX(created) AS created FROM ranking WHERE status = 'approved' AND ms > 0 GROUP BY name ORDER BY ms ASC LIMIT 10")->fetchAll();
        json_out(['items' => array_map(fn($r) => ['name' => $r['name'], 'ms' => (int)$r['ms'], 't' => (int)$r['created'] * 1000], $rows)]);
    }
    $b = read_json();
    if (!empty($b['web'])) json_out(['ok' => true]); // trampa para bots
    $name = clean_text($b['name'] ?? '', 24);
    $msg = clean_text($b['msg'] ?? '', 140);
    $ms = (int)($b['ms'] ?? 0);
    if (mb_strlen($name) < 2) json_out(['error' => 'nombre'], 422);
    if ($ms < 25000 || $ms > 604800000) json_out(['error' => 'tiempo'], 422); // juntar todas las hojas no se hace en menos de 25 s
    if (!rate_ok('rank', 6, 3600)) json_out(['error' => 'limite'], 429);
    q("INSERT INTO ranking (name, msg, status, created, ip_hash, ms) VALUES (?, ?, 'pending', ?, ?, ?)", [$name, $msg, time(), ip_hash(), $ms]);
    json_out(['ok' => true]);
});

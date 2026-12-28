<?php
require __DIR__ . '/_boot.php';
guard(function () {
    $m = only(['GET', 'POST']);
    ensure_tracks_cols(); ensure_musica_pts();
    if ($m === 'GET') {
        // las 10 mejores marcas de una canción (la mejor de cada nombre)
        $t = (int)($_GET['t'] ?? 0);
        $rows = q('SELECT name, pts, created FROM musica_pts WHERE track = ? ORDER BY pts DESC, id ASC LIMIT 400', [$t])->fetchAll(); $seen = []; $out = [];
        foreach ($rows as $r) { $k = mb_strtolower($r['name']); if (isset($seen[$k])) continue; $seen[$k] = 1; $out[] = ['name' => $r['name'], 'pts' => (int)$r['pts'], 't' => (int)$r['created'] * 1000]; if (count($out) >= 10) break; }
        json_out(['items' => $out]);
    }
    $b = read_json();
    if (!empty($b['web'])) json_out(['ok' => true]); // trampa para bots
    $t = (int)($b['t'] ?? 0);
    $name = clean_text($b['name'] ?? '', 24);
    $pts = (int)($b['pts'] ?? 0);
    if (mb_strlen($name) < 2) json_out(['error' => 'nombre'], 422);
    if ($pts < 1 || $pts > 9000) json_out(['error' => 'marca'], 422);
    $r = q('SELECT playable FROM tracks WHERE id = ? AND active = 1', [$t])->fetch();
    if (!$r || empty($r['playable'])) json_out(['error' => 'cancion'], 422);
    if (!rate_ok('song', 20, 3600)) json_out(['error' => 'limite'], 429);
    q('INSERT INTO musica_pts (track, name, pts, created, ip_hash) VALUES (?, ?, ?, ?, ?)', [$t, $name, $pts, time(), ip_hash()]);
    json_out(['ok' => true]);
});

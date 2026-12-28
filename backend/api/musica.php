<?php
require __DIR__ . '/_boot.php';
guard(function () {
    only(['GET']);
    ensure_tracks_cols();
    $rows = q('SELECT id, title, file, playable FROM tracks WHERE active = 1 ORDER BY sort_order, id')->fetchAll();
    $items = [];
    foreach ($rows as $r) {
        $u = track_url($r['file']);
        if ($u) $items[] = ['id' => (int)$r['id'], 'title' => $r['title'], 'url' => $u, 'playable' => !empty($r['playable'])];
    }
    json_out(['items' => $items]);
});

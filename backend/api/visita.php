<?php
require __DIR__ . '/_boot.php';
guard(function () {
    only(['POST']);
    $b = read_json();
    $tok = strtolower((string)($b['token'] ?? ''));
    if (!preg_match('/^[a-f0-9]{32}$/', $tok)) json_out(['error' => 'token'], 422);
    if (!rate_ok('visit', 60, 3600)) json_out(['error' => 'limite'], 429);
    $now = time();
    $pdo = db();
    $pdo->beginTransaction();
    $row = q('SELECT id FROM visitors WHERE token = ?', [$tok])->fetch();
    if ($row) {
        $id = (int)$row['id'];
        q('UPDATE visitors SET visits = visits + 1, last_seen = ? WHERE id = ?', [$now, $id]);
    } else {
        q('INSERT INTO visitors (token, first_seen, last_seen, visits) VALUES (?, ?, ?, 1)', [$tok, $now, $now]);
        $id = (int)$pdo->lastInsertId();
    }
    q('INSERT INTO visits (visitor_id, ts, day) VALUES (?, ?, ?)', [$id, $now, date('Y-m-d', $now)]);
    $pdo->commit();
    $n = (int) q('SELECT COUNT(*) FROM visitors WHERE id <= ?', [$id])->fetchColumn();
    $unique = (int) q('SELECT COUNT(*) FROM visitors')->fetchColumn();
    $visits = (int) q('SELECT COUNT(*) FROM visits')->fetchColumn();
    json_out(['n' => $n, 'unique' => $unique, 'visits' => $visits]);
});

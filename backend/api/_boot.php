<?php
// Núcleo compartido: configuración, base de datos y utilidades. No se accede directamente.
if (!defined('ISLA')) define('ISLA', 1);
if (basename($_SERVER['SCRIPT_NAME'] ?? '') === '_boot.php') { http_response_code(403); exit; }

$__cfg = null;
foreach ([dirname(__DIR__, 4) . '/isla_config.php', __DIR__ . '/config.php'] as $p) {
    if (is_file($p)) { $__cfg = require $p; break; }
}
if (!is_array($__cfg)) { http_response_code(500); exit('Falta api/config.php'); }
date_default_timezone_set($__cfg['tz'] ?? 'America/Santiago');
mb_internal_encoding('UTF-8');

function cfg(string $k, $d = null) { global $__cfg; return $__cfg[$k] ?? $d; }

function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    $env = getenv('ISLA_DSN');
    $dsn = $env ?: sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', cfg('db_host', 'localhost'), cfg('db_name'));
    $pdo = new PDO($dsn, $env ? null : cfg('db_user'), $env ? null : cfg('db_pass'), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

function q(string $sql, array $args = []): PDOStatement { $st = db()->prepare($sql); $st->execute($args); return $st; }

function ip_hash(): string { return substr(hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '0') . cfg('salt', '')), 0, 16); }

function json_out($data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function read_json(): array {
    $raw = file_get_contents('php://input', false, null, 0, 8192);
    $j = json_decode((string)$raw, true);
    return is_array($j) ? $j : [];
}

function clean_text($s, int $max): string {
    if (!is_string($s) || !mb_check_encoding($s, 'UTF-8')) return '';
    $s = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $s);
    $s = preg_replace('/\s+/u', ' ', (string)$s);
    return mb_substr(trim((string)$s), 0, $max);
}

// Límite por IP (hash). Devuelve false si ya se superó; si no, registra el intento.
function rate_ok(string $kind, int $limit, int $window, bool $record = true): bool {
    $now = time();
    if (random_int(1, 50) === 1) q('DELETE FROM rate WHERE ts < ?', [$now - 86400]);
    $n = (int) q('SELECT COUNT(*) FROM rate WHERE kind = ? AND ip_hash = ? AND ts > ?', [$kind, ip_hash(), $now - $window])->fetchColumn();
    if ($n >= $limit) return false;
    if ($record) q('INSERT INTO rate (kind, ip_hash, ts) VALUES (?, ?, ?)', [$kind, ip_hash(), $now]);
    return true;
}

function only(array $methods): string {
    $m = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (!in_array($m, $methods, true)) { header('Allow: ' . implode(', ', $methods)); json_out(['error' => 'metodo'], 405); }
    return $m;
}

function guard(callable $fn): void {
    try { $fn(); } catch (Throwable $e) { error_log('[isla] ' . $e->getMessage()); json_out(['error' => 'servidor'], 500); }
}

/* la tabla de mensajes gana correo y teléfono sin reinstalar */
function ensure_mensajes(): void {
    static $done = false; if ($done) return; $done = true;
    foreach (['email' => 'VARCHAR(80)', 'phone' => 'VARCHAR(24)'] as $c => $t) {
        try { db()->query("SELECT $c FROM mensajes LIMIT 1"); }
        catch (Throwable $e) { try { db()->exec("ALTER TABLE mensajes ADD COLUMN $c $t NOT NULL DEFAULT ''"); } catch (Throwable $e2) { error_log('[isla] ' . $e2->getMessage()); } }
    }
}

/* tabla de la contrarreloj: se crea sola la primera vez (no hace falta reinstalar) */
function ensure_carrera(): void {
    static $done = false; if ($done) return; $done = true;
    $sqlite = db()->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite';
    $PK = $sqlite ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'INT UNSIGNED AUTO_INCREMENT PRIMARY KEY';
    $ENG = $sqlite ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4';
    db()->exec("CREATE TABLE IF NOT EXISTS carrera (id $PK, name VARCHAR(24) NOT NULL, ms INT NOT NULL, created INT NOT NULL, ip_hash CHAR(16) NOT NULL DEFAULT ''" . ($sqlite ? '' : ', INDEX ix_ms (ms)') . ")$ENG");
}

/* ---- carpetas /music y /cv (se llenan por FTP / Administrador de archivos) ---- */
function site_base(): string {
    $d = dirname(dirname($_SERVER['SCRIPT_NAME'] ?? '/x/y'));
    return ($d === '/' || $d === '\\' || $d === '.') ? '' : rtrim($d, '/');
}
function media_dir(string $k): string { return dirname(__DIR__) . '/' . $k; }
function media_url(string $k): string { return cfg($k . '_url', site_base() . '/' . $k . '/'); }
function media_files(string $k, array $exts): array {
    $out = [];
    $dir = media_dir($k);
    if (!is_dir($dir)) return $out;
    foreach (scandir($dir) ?: [] as $f) {
        if ($f[0] === '.' || !is_file($dir . '/' . $f)) continue;
        if (!in_array(strtolower(pathinfo($f, PATHINFO_EXTENSION)), $exts, true)) continue;
        if (!mb_check_encoding($f, 'UTF-8')) continue;
        $out[] = $f;
    }
    sort($out, SORT_NATURAL | SORT_FLAG_CASE);
    return $out;
}
const AUDIO_EXTS = ['mp3', 'ogg', 'wav', 'm4a', 'aac'];
const CV_EXTS = ['pdf', 'docx', 'doc', 'odt'];
function track_url(string $file): ?string {
    if (is_file(media_dir('music') . '/' . $file)) return media_url('music') . rawurlencode($file);
    if (is_file(dirname(__DIR__) . '/uploads/musica/' . $file)) return cfg('uploads_url', site_base() . '/uploads/musica/') . rawurlencode($file);
    return null;
}
/* Registra en la base las canciones nuevas de /music (quedan SIN publicar hasta que las actives en el panel). */
function sync_tracks(): array {
    ensure_tracks_cols();
    $known = [];
    foreach (q('SELECT file FROM tracks')->fetchAll() as $r) $known[$r['file']] = 1;
    $max = (int) q('SELECT COALESCE(MAX(sort_order), 0) FROM tracks')->fetchColumn();
    $skipped = [];
    foreach (media_files('music', AUDIO_EXTS) as $f) {
        if (isset($known[$f])) continue;
        if (mb_strlen($f) > 64) { $skipped[] = $f; continue; }
        $t = trim(preg_replace('/\s+/u', ' ', str_replace(['_', '-'], ' ', pathinfo($f, PATHINFO_FILENAME))));
        q('INSERT INTO tracks (title, file, sort_order, active, created) VALUES (?, ?, ?, 0, ?)', [mb_substr($t, 0, 80), $f, ++$max, time()]);
    }
    return $skipped;
}
function setting_get(string $k) { $r = q('SELECT v FROM settings WHERE k = ?', [$k])->fetch(); return $r ? $r['v'] : null; }
function setting_set(string $k, string $v): void { q('DELETE FROM settings WHERE k = ?', [$k]); q('INSERT INTO settings (k, v) VALUES (?, ?)', [$k, $v]); }

/* columna de tiempo en el ranking de recolectores (se agrega sola la primera vez) */
function ensure_ranking_ms(): void {
    static $done = false; if ($done) return; $done = true;
    try { $c = db()->query('SELECT ms FROM ranking LIMIT 1'); if ($c) return; } catch (Throwable $e) {}
    try { db()->exec('ALTER TABLE ranking ADD COLUMN ms INT NOT NULL DEFAULT 0'); } catch (Throwable $e) {}
}
/* tabla de marcas de la Bóveda (combinaciones descifradas) */
function ensure_boveda(): void {
    static $done = false; if ($done) return; $done = true;
    $sqlite = db()->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite';
    $PK = $sqlite ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'INT AUTO_INCREMENT PRIMARY KEY'; $ENG = $sqlite ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4';
    db()->exec("CREATE TABLE IF NOT EXISTS boveda (id $PK, name VARCHAR(24) NOT NULL, n INT NOT NULL, created INT NOT NULL, ip_hash CHAR(16) NOT NULL DEFAULT ''" . ($sqlite ? '' : ', INDEX ix_n (n)') . ")$ENG");
}
/* tabla de alturas de la Torre de ductos (grúa de la Obra EDPs) */
function ensure_torre(): void {
    static $done = false; if ($done) return; $done = true;
    $sqlite = db()->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite';
    $PK = $sqlite ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'INT AUTO_INCREMENT PRIMARY KEY'; $ENG = $sqlite ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4';
    db()->exec("CREATE TABLE IF NOT EXISTS torre (id $PK, name VARCHAR(24) NOT NULL, n INT NOT NULL, created INT NOT NULL, ip_hash CHAR(16) NOT NULL DEFAULT ''" . ($sqlite ? '' : ', INDEX ix_tn (n)') . ")$ENG");
}
/* columna "jugable" de las canciones y tabla de récords del minijuego musical (se crean solas) */
function ensure_tracks_cols(): void {
    static $done = false; if ($done) return; $done = true;
    try { $c = db()->query('SELECT playable FROM tracks LIMIT 1'); if ($c) return; } catch (Throwable $e) {}
    try { db()->exec('ALTER TABLE tracks ADD COLUMN playable TINYINT NOT NULL DEFAULT 1'); } catch (Throwable $e) { error_log('[isla] ' . $e->getMessage()); }
}
function ensure_musica_pts(): void {
    static $done = false; if ($done) return; $done = true;
    $sqlite = db()->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite';
    $PK = $sqlite ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'INT AUTO_INCREMENT PRIMARY KEY'; $ENG = $sqlite ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4';
    db()->exec("CREATE TABLE IF NOT EXISTS musica_pts (id $PK, track INT NOT NULL, name VARCHAR(24) NOT NULL, pts INT NOT NULL, created INT NOT NULL, ip_hash CHAR(16) NOT NULL DEFAULT ''" . ($sqlite ? '' : ', INDEX ix_tp (track, pts)') . ")$ENG");
}
/* tabla de tiempos del Caza-enlaces (Acortador) */
function ensure_enlaces(): void {
    static $done = false; if ($done) return; $done = true;
    $sqlite = db()->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite';
    $PK = $sqlite ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'INT AUTO_INCREMENT PRIMARY KEY'; $ENG = $sqlite ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4';
    db()->exec("CREATE TABLE IF NOT EXISTS enlaces (id $PK, name VARCHAR(24) NOT NULL, ms INT NOT NULL, created INT NOT NULL, ip_hash CHAR(16) NOT NULL DEFAULT ''" . ($sqlite ? '' : ', INDEX ix_ms (ms)') . ")$ENG");
}

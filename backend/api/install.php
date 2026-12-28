<?php
// Crea las tablas y la cuenta del panel. Ábrelo una vez como api/install.php?k=TU_INSTALL_KEY y BÓRRALO después.
require __DIR__ . '/_boot.php';
header('Content-Type: text/html; charset=utf-8');
header('X-Robots-Tag: noindex');
if (!hash_equals((string)cfg('install_key'), (string)($_GET['k'] ?? ''))) { http_response_code(403); exit('Clave de instalación incorrecta.'); }

$out = [];
$ok = true;
function line(string $s, bool $good = true): void { global $out, $ok; $out[] = ($good ? '✔ ' : '✘ ') . $s; if (!$good) $ok = false; }

line('PHP ' . PHP_VERSION, version_compare(PHP_VERSION, '7.4', '>='));
foreach (['pdo_mysql', 'mbstring', 'fileinfo', 'openssl'] as $e) if (!extension_loaded($e) && !(getenv('ISLA_DSN') && $e === 'pdo_mysql')) line("Falta la extensión $e", false);

try {
    $pdo = db();
    $sqlite = $pdo->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite';
    $PK = $sqlite ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'INT UNSIGNED AUTO_INCREMENT PRIMARY KEY';
    $ENG = $sqlite ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4';
    $ix = fn(string $s) => $sqlite ? '' : ', ' . $s;
    $T = [
        'ranking' => "CREATE TABLE IF NOT EXISTS ranking (id $PK, name VARCHAR(24) NOT NULL, msg VARCHAR(140) NOT NULL DEFAULT '', status VARCHAR(10) NOT NULL DEFAULT 'pending', created INT NOT NULL, ip_hash CHAR(16) NOT NULL DEFAULT '', ms INT NOT NULL DEFAULT 0" . $ix('INDEX ix_status (status, created)') . ")$ENG",
        'mensajes' => "CREATE TABLE IF NOT EXISTS mensajes (id $PK, name VARCHAR(40) NOT NULL DEFAULT '', contact VARCHAR(80) NOT NULL DEFAULT '', msg VARCHAR(600) NOT NULL, is_read TINYINT NOT NULL DEFAULT 0, created INT NOT NULL, ip_hash CHAR(16) NOT NULL DEFAULT ''" . $ix('INDEX ix_read (is_read, created)') . ")$ENG",
        'visitors' => "CREATE TABLE IF NOT EXISTS visitors (id $PK, token CHAR(32) NOT NULL UNIQUE, first_seen INT NOT NULL, last_seen INT NOT NULL, visits INT NOT NULL DEFAULT 1)$ENG",
        'visits' => "CREATE TABLE IF NOT EXISTS visits (id $PK, visitor_id INT NOT NULL, ts INT NOT NULL, day CHAR(10) NOT NULL" . $ix('INDEX ix_day (day)') . ")$ENG",
        'tracks' => "CREATE TABLE IF NOT EXISTS tracks (id $PK, title VARCHAR(80) NOT NULL, file VARCHAR(64) NOT NULL, sort_order INT NOT NULL DEFAULT 0, active TINYINT NOT NULL DEFAULT 1, created INT NOT NULL)$ENG",
        'settings' => "CREATE TABLE IF NOT EXISTS settings (k VARCHAR(40) NOT NULL PRIMARY KEY, v TEXT NOT NULL)$ENG",
        'carrera' => "CREATE TABLE IF NOT EXISTS carrera (id $PK, name VARCHAR(24) NOT NULL, ms INT NOT NULL, created INT NOT NULL, ip_hash CHAR(16) NOT NULL DEFAULT ''" . $ix('INDEX ix_ms (ms)') . ")$ENG",
        'boveda' => "CREATE TABLE IF NOT EXISTS boveda (id $PK, name VARCHAR(24) NOT NULL, n INT NOT NULL, created INT NOT NULL, ip_hash CHAR(16) NOT NULL DEFAULT ''" . $ix('INDEX ix_n (n)') . ")$ENG",
        'rate' => "CREATE TABLE IF NOT EXISTS rate (id $PK, kind VARCHAR(12) NOT NULL, ip_hash CHAR(16) NOT NULL, ts INT NOT NULL" . $ix('INDEX ix_rate (kind, ip_hash, ts)') . ")$ENG",
    ];
    foreach ($T as $name => $sql) { $pdo->exec($sql); line("Tabla $name lista"); }
    ensure_mensajes(); line('Buzón con correo y teléfono listo');
    if (!q("SELECT 1 FROM settings WHERE k = 'admin_hash'")->fetch()) {
        q('INSERT INTO settings (k, v) VALUES (?, ?)', ['admin_user', (string)cfg('admin_user', 'bastian')]);
        q('INSERT INTO settings (k, v) VALUES (?, ?)', ['admin_hash', (string)cfg('admin_hash')]);
        line('Cuenta del panel creada (usuario: ' . htmlspecialchars((string)cfg('admin_user', 'bastian')) . ')');
    } else line('La cuenta del panel ya existía (no se modificó)');
} catch (Throwable $e) { line('Base de datos: ' . htmlspecialchars($e->getMessage()), false); }

$dir = dirname(__DIR__) . '/uploads/musica';
if (!is_dir($dir)) @mkdir($dir, 0755, true);
if (is_dir($dir)) {
    @file_put_contents($dir . '/.htaccess', "Options -Indexes -ExecCGI\n<FilesMatch \"\\.(php|phtml|phar|cgi|pl|py)\$\">\n  <IfModule mod_authz_core.c>\n    Require all denied\n  </IfModule>\n  <IfModule !mod_authz_core.c>\n    Order allow,deny\n    Deny from all\n  </IfModule>\n</FilesMatch>\n");
    @file_put_contents($dir . '/index.html', '');
    line('Carpeta uploads/musica ' . (is_writable($dir) ? 'lista' : 'sin permiso de escritura'), is_writable($dir));
} else line('No se pudo crear uploads/musica', false);
foreach (['music' => 'música', 'cv' => 'CV'] as $d => $lbl) {
    $dd = dirname(__DIR__) . '/' . $d;
    if (!is_dir($dd)) @mkdir($dd, 0755, true);
    line("Carpeta /$d ($lbl) " . (is_dir($dd) ? 'lista' : 'no se pudo crear (créala a mano)'), is_dir($dd));
}
?>
<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Instalación</title>
<body style="font:16px/1.6 system-ui;max-width:640px;margin:32px auto;padding:0 16px">
<h1>Instalación de la Isla BNIS</h1>
<pre style="white-space:pre-wrap"><?= htmlspecialchars(implode("\n", $out)) ?></pre>
<p><?= $ok ? '<b>Todo listo.</b> Ahora <b>borra api/install.php</b> del servidor y entra a /panel.' : '<b>Hay errores:</b> corrígelos y recarga esta página.' ?></p>
</body>

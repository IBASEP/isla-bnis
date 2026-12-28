<?php
// Diagnóstico de la instalación. Ábrelo como  /api/salud.php?k=TU_INSTALL_KEY  (la misma clave de install.php) y bórralo cuando termines.
require __DIR__ . '/_boot.php';
header('Content-Type: text/plain; charset=utf-8');
header('X-Robots-Tag: noindex');
if (!hash_equals((string)cfg('install_key'), (string)($_GET['k'] ?? ''))) { http_response_code(403); exit('Clave incorrecta.'); }
function ok($t, $good = true) { echo ($good ? '[OK]   ' : '[FALLA]') . ' ' . $t . "\n"; }
echo "Diagnóstico Isla BNIS\n=====================\n";
echo 'Carpeta de esta api: ' . __DIR__ . "\n";
echo 'SCRIPT_NAME: ' . ($_SERVER['SCRIPT_NAME'] ?? '?') . "\n\n";
ok('PHP ' . PHP_VERSION, version_compare(PHP_VERSION, '7.4', '>='));
foreach (['_boot', 'ranking', 'carrera', 'enlaces', 'boveda', 'torre', 'musica', 'musica_pts', 'mensaje', 'visita', 'cv'] as $f) ok("api/$f.php " . (is_file(__DIR__ . "/$f.php") ? 'existe' : 'NO EXISTE: súbelo'), is_file(__DIR__ . "/$f.php"));
foreach (['ensure_torre', 'ensure_tracks_cols', 'ensure_musica_pts', 'ensure_boveda', 'ensure_enlaces', 'ensure_carrera', 'ensure_mensajes', 'sync_tracks', 'track_url'] as $fn) ok("_boot.php tiene $fn()", function_exists($fn));
try {
    db(); ok('Conexión a la base de datos');
    foreach (['ranking', 'mensajes', 'tracks', 'carrera', 'enlaces', 'boveda', 'torre', 'musica_pts', 'rate', 'settings'] as $t) {
        try { $n = (int) q("SELECT COUNT(*) FROM $t")->fetchColumn(); ok("tabla $t ($n filas)"); }
        catch (Throwable $e) { ok("tabla $t: " . $e->getMessage() . ' (se crea sola al usar el juego, salvo rate/settings/tracks/mensajes)', false); }
    }
    if (function_exists('ensure_tracks_cols')) ensure_tracks_cols();
    echo "\nCanciones (lo que ve el juego)\n";
    foreach (q('SELECT id, title, file, active' . (function_exists('ensure_tracks_cols') ? ', playable' : '') . ' FROM tracks ORDER BY sort_order, id')->fetchAll() as $r) {
        $u = function_exists('track_url') ? track_url($r['file']) : null;
        ok('#' . $r['id'] . ' "' . $r['title'] . '" archivo=' . $r['file'] . ' publicada=' . $r['active'] . ' url=' . ($u ?: 'ARCHIVO NO ENCONTRADO en /music ni /uploads/musica'), (bool)$u);
    }
    try { $cs = q('SHOW CREATE TABLE mensajes')->fetch(); echo "\nmensajes: " . (stripos((string)($cs['Create Table'] ?? ''), 'utf8mb4') !== false ? 'utf8mb4 (admite emojis)' : 'NO es utf8mb4 (los emojis se quitan solos)') . "\n"; } catch (Throwable $e) {}
} catch (Throwable $e) { ok('Base de datos: ' . $e->getMessage(), false); }
echo "\nSi todo está [OK] y el juego igual falla, abre /api/musica.php y /api/torre.php en el navegador: deben mostrar JSON.\n";

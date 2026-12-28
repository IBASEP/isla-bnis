<?php
// Panel de la Isla BNIS: ranking, buzón, visitas y música.
require __DIR__ . '/../api/_boot.php';

$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
session_name('isla_panel');
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
session_start();
$nonce = base64_encode(random_bytes(12));
header("Content-Security-Policy: default-src 'none'; style-src 'nonce-$nonce'; media-src 'self'; img-src 'self' data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');

function h($s): string { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function setting(string $k) { $r = q('SELECT v FROM settings WHERE k = ?', [$k])->fetch(); return $r ? $r['v'] : null; }
function go(string $v, string $flash = ''): void { if ($flash !== '') $_SESSION['flash'] = $flash; header('Location: ?v=' . $v); exit; }
function fdate(int $t): string { return date('d-m-Y H:i', $t); }

if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));
$csrf = $_SESSION['csrf'];
$err = '';
$isPost = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST';
if ($isPost && !hash_equals($csrf, (string)($_POST['csrf'] ?? ''))) { http_response_code(400); exit('Solicitud inválida. Recarga la página.'); }
if (!empty($_SESSION['auth']) && time() - ($_SESSION['seen'] ?? 0) > 8 * 3600) { $_SESSION = ['csrf' => $csrf]; }

try {
    $act = $isPost ? (string)($_POST['a'] ?? '') : '';

    if (empty($_SESSION['auth'])) {
        if ($act === 'login') {
            if (!rate_ok('login', 5, 900, false)) { $err = 'Demasiados intentos. Espera 15 minutos.'; }
            else {
                $okU = hash_equals((string)setting('admin_user'), trim((string)($_POST['u'] ?? '')));
                $okP = password_verify((string)($_POST['p'] ?? ''), (string)setting('admin_hash'));
                if ($okU && $okP) { session_regenerate_id(true); $_SESSION['auth'] = 1; $_SESSION['seen'] = time(); $_SESSION['csrf'] = bin2hex(random_bytes(16)); go('resumen'); }
                rate_ok('login', 5, 900, true);
                $err = 'Usuario o clave incorrectos.';
            }
        }
        render_login($err, $csrf, $nonce);
        exit;
    }
    $_SESSION['seen'] = time();

    if ($act === 'logout') { $_SESSION = []; session_destroy(); header('Location: ?'); exit; }

    if ($isPost) {
        $id = (int)($_POST['id'] ?? 0);
        switch ($act) {
            case 'rank':
                $st = (string)($_POST['s'] ?? '');
                if (in_array($st, ['approved', 'rejected', 'pending'], true)) q('UPDATE ranking SET status = ? WHERE id = ?', [$st, $id]);
                go('ranking&s=' . urlencode((string)($_POST['back'] ?? 'pending')), 'Actualizado');
            case 'racedel': ensure_carrera(); q('DELETE FROM carrera WHERE id = ?', [$id]); go('carrera', 'Tiempo eliminado');
            case 'towerdel': ensure_torre(); q('DELETE FROM torre WHERE id = ?', [$id]); go('torre', 'Marca eliminada');
            case 'vaultdel': ensure_boveda(); q('DELETE FROM boveda WHERE id = ?', [$id]); go('boveda', 'Marca eliminada');
            case 'linkdel': ensure_enlaces(); q('DELETE FROM enlaces WHERE id = ?', [$id]); go('enlaces', 'Tiempo eliminado');
            case 'rankdel': q('DELETE FROM ranking WHERE id = ?', [$id]); go('ranking&s=' . urlencode((string)($_POST['back'] ?? 'pending')), 'Eliminado');
            case 'msgread': q('UPDATE mensajes SET is_read = ? WHERE id = ?', [(int)!empty($_POST['r']), $id]); go('mensajes', 'Actualizado');
            case 'msgdel': q('DELETE FROM mensajes WHERE id = ?', [$id]); go('mensajes', 'Mensaje eliminado');
            case 'msgall': q('UPDATE mensajes SET is_read = 1'); go('mensajes', 'Todos marcados como leídos');
            case 'trksave':
                $t = clean_text($_POST['title'] ?? '', 80);
                if ($t === '') go('musica', 'El nombre no puede quedar vacío.');
                q('UPDATE tracks SET title = ? WHERE id = ?', [$t, $id]); go('musica', 'Nombre guardado');
            case 'trkplay': ensure_tracks_cols(); q('UPDATE tracks SET playable = ? WHERE id = ?', [(int)!empty($_POST['r']), $id]); go('musica', 'Actualizado');
            case 'ptsdel': ensure_musica_pts(); q('DELETE FROM musica_pts WHERE id = ?', [$id]); go('musica', 'Marca eliminada');
            case 'trkact': q('UPDATE tracks SET active = ? WHERE id = ?', [(int)!empty($_POST['r']), $id]); go('musica', 'Actualizado');
            case 'trkmove':
                $rows = q('SELECT id FROM tracks ORDER BY sort_order, id')->fetchAll(PDO::FETCH_COLUMN);
                $i = array_search($id, array_map('intval', $rows), true);
                $d = (string)($_POST['d'] ?? '');
                $j = $d === 'up' ? $i - 1 : ($d === 'top' ? 0 : $i + 1);
                if ($i !== false && isset($rows[$j]) && $i !== $j) { $x = array_splice($rows, $i, 1); array_splice($rows, $j, 0, $x); }
                foreach (array_values($rows) as $n => $rid) q('UPDATE tracks SET sort_order = ? WHERE id = ?', [$n + 1, $rid]);
                go('musica');
            case 'trkdel':
                $r = q('SELECT file FROM tracks WHERE id = ?', [$id])->fetch();
                if ($r && !track_url($r['file'])) { q('DELETE FROM tracks WHERE id = ?', [$id]); go('musica', 'Registro eliminado'); }
                go('musica', 'Para quitar una canción existente, bórrala de la carpeta /music (o solo desactívala).');
            case 'cvset':
                $f = basename((string)($_POST['f'] ?? ''));
                if ($f === '') { q('DELETE FROM settings WHERE k = ?', ['cv_file']); go('cv', 'Ningún CV publicado'); }
                if (!in_array($f, media_files('cv', CV_EXTS), true)) go('cv', 'Ese archivo no está en la carpeta /cv.');
                setting_set('cv_file', $f); go('cv', 'CV publicado: ' . $f);
            case 'pass':
                $cur = (string)($_POST['cur'] ?? ''); $n1 = (string)($_POST['n1'] ?? ''); $n2 = (string)($_POST['n2'] ?? '');
                if (!password_verify($cur, (string)setting('admin_hash'))) go('cuenta', 'La clave actual no coincide.');
                if (strlen($n1) < 10) go('cuenta', 'La clave nueva debe tener al menos 10 caracteres.');
                if ($n1 !== $n2) go('cuenta', 'Las claves nuevas no coinciden.');
                q('UPDATE settings SET v = ? WHERE k = ?', [password_hash($n1, PASSWORD_DEFAULT), 'admin_hash']);
                go('cuenta', 'Clave actualizada');
        }
    }

    $v = (string)($_GET['v'] ?? 'resumen');
    if (!in_array($v, ['resumen', 'ranking', 'carrera', 'enlaces', 'boveda', 'torre', 'mensajes', 'musica', 'cv', 'cuenta'], true)) $v = 'resumen';
    $pend = (int) q("SELECT COUNT(*) FROM ranking WHERE status = 'pending'")->fetchColumn();
    $unread = (int) q('SELECT COUNT(*) FROM mensajes WHERE is_read = 0')->fetchColumn();
    $flash = $_SESSION['flash'] ?? ''; unset($_SESSION['flash']);

    ob_start();
    if ($v === 'resumen') {
        $today = date('Y-m-d');
        $tv = (int) q('SELECT COUNT(*) FROM visits')->fetchColumn();
        $uv = (int) q('SELECT COUNT(*) FROM visitors')->fetchColumn();
        $tvd = (int) q('SELECT COUNT(*) FROM visits WHERE day = ?', [$today])->fetchColumn();
        $uvd = (int) q('SELECT COUNT(DISTINCT visitor_id) FROM visits WHERE day = ?', [$today])->fetchColumn();
        $since = date('Y-m-d', strtotime('-13 days'));
        $byDay = [];
        foreach (q('SELECT day, COUNT(*) c, COUNT(DISTINCT visitor_id) u FROM visits WHERE day >= ? GROUP BY day', [$since])->fetchAll() as $r) $byDay[$r['day']] = $r;
        $days = []; $mx = 1;
        for ($i = 13; $i >= 0; $i--) { $d = date('Y-m-d', strtotime("-$i days")); $c = (int)($byDay[$d]['c'] ?? 0); $u = (int)($byDay[$d]['u'] ?? 0); $days[] = [$d, $c, $u]; $mx = max($mx, $c); }
        $col = (int) q("SELECT COUNT(*) FROM ranking WHERE status = 'approved'")->fetchColumn();
        echo '<h1>Resumen</h1><div class="cards">';
        foreach ([['Visitas totales', $tv], ['Personas distintas', $uv], ['Visitas hoy', $tvd], ['Personas hoy', $uvd], ['Ranking por aprobar', $pend], ['Mensajes sin leer', $unread], ['Recolectores publicados', $col]] as $c) echo '<div class="card"><b>' . number_format($c[1], 0, ',', '.') . '</b><span>' . h($c[0]) . '</span></div>';
        echo '</div><h2>Últimos 14 días</h2><style nonce="' . $nonce . '">';
        foreach ($days as $k => [$d, $c, $u]) echo '.b' . $k . '{width:' . ($c ? max(3, round($c / $mx * 100)) : 0) . '%}';
        echo '</style><div class="bars">';
        foreach ($days as $k => [$d, $c, $u]) echo '<div class="bar"><span class="d">' . h(substr($d, 8, 2) . '/' . substr($d, 5, 2)) . '</span><i class="b' . $k . '"></i><span class="n">' . $c . ' visitas · ' . $u . ' personas</span></div>';
        echo '</div><p class="soft">«Personas distintas» cuenta navegadores únicos (se identifican con un código guardado en el navegador); alguien que borre sus datos o use otro dispositivo cuenta como otra persona.</p>';
    } elseif ($v === 'ranking') {
        $s = (string)($_GET['s'] ?? 'pending'); if (!in_array($s, ['pending', 'approved', 'rejected'], true)) $s = 'pending';
        $names = ['pending' => 'Por aprobar', 'approved' => 'Publicados', 'rejected' => 'Rechazados'];
        echo '<h1>Ranking de recolectores</h1><div class="tabs sub">';
        foreach ($names as $k => $n) echo '<a href="?v=ranking&s=' . $k . '"' . ($k === $s ? ' class="on"' : '') . '>' . h($n) . ($k === 'pending' && $pend ? ' <em>' . $pend . '</em>' : '') . '</a>';
        echo '</div><p class="soft">El tablero del juego muestra los 10 mejores tiempos publicados (un tiempo por nombre) juntando todas las hojas. Aquí apruebas los nombres.</p>';
        ensure_ranking_ms(); $rows = q('SELECT * FROM ranking WHERE status = ? ORDER BY created DESC, id DESC LIMIT 200', [$s])->fetchAll();
        if (!$rows) echo '<p class="empty">No hay registros aquí.</p>';
        foreach ($rows as $r) {
            $rt = (int)($r['ms'] ?? 0) > 0 ? ' · ' . floor($r['ms'] / 60000) . ':' . str_pad(number_format(fmod($r['ms'] / 1000, 60), 2, '.', ''), 5, '0', STR_PAD_LEFT) : ' · (sin tiempo)';
            echo '<div class="row"><div class="main"><b>' . h($r['name']) . h($rt) . '</b>' . ($r['msg'] !== '' ? '<p>' . h($r['msg']) . '</p>' : '') . '<small>' . fdate((int)$r['created']) . '</small></div><div class="acts">';
            foreach (['approved' => ['Publicar', 'ok'], 'rejected' => ['Rechazar', ''], 'pending' => ['A pendiente', '']] as $st => [$lab, $cl]) if ($st !== $s) echo '<form method="post"><input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="a" value="rank"><input type="hidden" name="id" value="' . (int)$r['id'] . '"><input type="hidden" name="s" value="' . $st . '"><input type="hidden" name="back" value="' . h($s) . '"><button class="' . $cl . '">' . h($lab) . '</button></form>';
            echo '<details><summary>Eliminar</summary><form method="post"><input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="a" value="rankdel"><input type="hidden" name="id" value="' . (int)$r['id'] . '"><input type="hidden" name="back" value="' . h($s) . '"><button class="danger">Sí, eliminar</button></form></details></div></div>';
        }
    } elseif ($v === 'carrera') {
        ensure_carrera();
        echo '<h1>Contrarreloj</h1><p class="soft">Tiempos enviados desde el Motódromo BNIS. El juego muestra los 10 mejores (uno por nombre). Si alguien hizo trampa, elimina su registro.</p>';
        $rows = q('SELECT * FROM carrera ORDER BY ms ASC, id ASC LIMIT 200')->fetchAll();
        if (!$rows) echo '<p class="empty">Aún no hay tiempos.</p>';
        foreach ($rows as $i => $r) {
            $s = $r['ms'] / 1000; $t = floor($s / 60) . ':' . str_pad(number_format(fmod($s, 60), 2, '.', ''), 5, '0', STR_PAD_LEFT);
            echo '<div class="row"><div class="main"><b>' . ($i + 1) . '. ' . h($r['name']) . ' · ' . h($t) . '</b><small>' . fdate((int)$r['created']) . '</small></div><div class="acts"><details><summary>Eliminar</summary><form method="post"><input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="a" value="racedel"><input type="hidden" name="id" value="' . (int)$r['id'] . '"><button class="danger">Sí, eliminar</button></form></details></div></div>';
        }
    } elseif ($v === 'enlaces') {
        ensure_enlaces();
        echo '<h1>Acortador · Caza-enlaces</h1><p class="soft">Tiempos del minijuego del Acortador de URLs (20 eslabones; cada tijeretazo suma segundos). El tablero muestra los 10 mejores, uno por nombre. Si alguien hizo trampa, elimina su registro.</p>';
        $rows = q('SELECT * FROM enlaces ORDER BY ms ASC, id ASC LIMIT 200')->fetchAll();
        if (!$rows) echo '<p class="empty">Aún no hay tiempos.</p>';
        foreach ($rows as $i => $r) {
            $s = $r['ms'] / 1000; $t = floor($s / 60) . ':' . str_pad(number_format(fmod($s, 60), 2, '.', ''), 5, '0', STR_PAD_LEFT);
            echo '<div class="row"><div class="main"><b>' . ($i + 1) . '. ' . h($r['name']) . ' · ' . h($t) . '</b><small>' . fdate((int)$r['created']) . '</small></div><div class="acts"><details><summary>Eliminar</summary><form method="post"><input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="a" value="linkdel"><input type="hidden" name="id" value="' . (int)$r['id'] . '"><button class="danger">Sí, eliminar</button></form></details></div></div>';
        }
    } elseif ($v === 'boveda') {
        ensure_boveda();
        echo '<h1>Bóveda · combinaciones</h1><p class="soft">Marcas del juego de la bóveda (hasta 100 combinaciones). El tablero muestra las 10 mejores, una por nombre, con su fecha. Si alguien hizo trampa, elimina su registro.</p>';
        $rows = q('SELECT * FROM boveda ORDER BY n DESC, id ASC LIMIT 200')->fetchAll();
        if (!$rows) echo '<p class="empty">Aún no hay marcas.</p>';
        foreach ($rows as $i => $r) {
            echo '<div class="row"><div class="main"><b>' . ($i + 1) . '. ' . h($r['name']) . ' · ' . (int)$r['n'] . ' combinaciones</b><small>' . fdate((int)$r['created']) . '</small></div><div class="acts"><details><summary>Eliminar</summary><form method="post"><input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="a" value="vaultdel"><input type="hidden" name="id" value="' . (int)$r['id'] . '"><button class="danger">Sí, eliminar</button></form></details></div></div>';
        }
    } elseif ($v === 'torre') {
        ensure_torre();
        echo '<h1>Obra · torre de ductos</h1><p class="soft">Alturas del juego de la grúa (máximo 250 ductos). El tablero muestra las 10 mejores, una por nombre. Si alguien hizo trampa, elimina su registro.</p>';
        $rows = q('SELECT * FROM torre ORDER BY n DESC, id ASC LIMIT 200')->fetchAll();
        if (!$rows) echo '<p class="empty">Aún no hay marcas.</p>';
        foreach ($rows as $i => $r) {
            echo '<div class="row"><div class="main"><b>' . ($i + 1) . '. ' . h($r['name']) . ' · ' . (int)$r['n'] . ' ductos</b><small>' . fdate((int)$r['created']) . '</small></div><div class="acts"><details><summary>Eliminar</summary><form method="post"><input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="a" value="towerdel"><input type="hidden" name="id" value="' . (int)$r['id'] . '"><button class="danger">Sí, eliminar</button></form></details></div></div>';
        }
    } elseif ($v === 'mensajes') {
        echo '<h1>Buzón</h1>';
        if ($unread) echo '<form method="post" class="inline"><input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="a" value="msgall"><button>Marcar todos como leídos</button></form>';
        ensure_mensajes();
        $rows = q('SELECT * FROM mensajes ORDER BY is_read, created DESC, id DESC LIMIT 300')->fetchAll();
        if (!$rows) echo '<p class="empty">Aún no hay mensajes.</p>';
        foreach ($rows as $r) {
            echo '<div class="row' . ($r['is_read'] ? '' : ' unread') . '"><div class="main"><b>' . h($r['name'] !== '' ? $r['name'] : 'Anónimo') . '</b>' . ((($r['email'] ?? '') !== '') ? ' <span class="soft">· <a href="mailto:' . h($r['email']) . '">' . h($r['email']) . '</a></span>' : '') . ((($r['phone'] ?? '') !== '') ? ' <span class="soft">· <a href="tel:' . h(preg_replace('/[^\d+]/', '', $r['phone'])) . '">' . h($r['phone']) . '</a></span>' : '') . ($r['contact'] !== '' ? ' <span class="soft">· ' . h($r['contact']) . '</span>' : '') . '<p>' . nl2br(h($r['msg'])) . '</p><small>' . fdate((int)$r['created']) . '</small></div><div class="acts">';
            echo '<form method="post"><input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="a" value="msgread"><input type="hidden" name="id" value="' . (int)$r['id'] . '">' . ($r['is_read'] ? '' : '<input type="hidden" name="r" value="1">') . '<button>' . ($r['is_read'] ? 'Marcar sin leer' : 'Marcar leído') . '</button></form>';
            echo '<details><summary>Eliminar</summary><form method="post"><input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="a" value="msgdel"><input type="hidden" name="id" value="' . (int)$r['id'] . '"><button class="danger">Sí, eliminar</button></form></details></div></div>';
        }
    } elseif ($v === 'musica') {
        $skipped = sync_tracks(); ensure_musica_pts();
        echo '<h1>Música</h1><p class="soft">Sube tus archivos (mp3, ogg, wav, m4a) a la carpeta <b>/music</b> del proyecto. Aparecen aquí solos, <b>sin publicar</b>; tú decides cuáles suenan, en qué orden y con qué nombre. Además, cada canción puede ser <b>jugable</b> (minijuego de ritmo del escenario, con tabla de récords) o solo para escuchar: déjalas como <i>no jugable</i> si son mixes muy largos.</p>';
        if ($skipped) echo '<p class="soft">Nombres de archivo demasiado largos (máx. 64 caracteres), renómbralos: ' . h(implode(', ', $skipped)) . '</p>';
        $rows = q('SELECT * FROM tracks ORDER BY sort_order, id')->fetchAll();
        $np = 0; foreach ($rows as $r) if ($r['active'] && track_url($r['file'])) $np++;
        echo '<p><b>' . $np . '</b> publicadas de ' . count($rows) . ' en la carpeta.</p>';
        if (!$rows) echo '<p class="empty">Todavía no hay canciones en /music.</p>';
        foreach ($rows as $r) {
            $url = track_url($r['file']);
            $f = '<input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="id" value="' . (int)$r['id'] . '">';
            echo '<div class="row' . ($r['active'] ? '' : ' off') . '"><div class="main">';
            echo '<form method="post" class="inl">' . $f . '<input type="hidden" name="a" value="trksave"><input name="title" maxlength="80" value="' . h($r['title']) . '" aria-label="Nombre que se muestra"><button>Guardar nombre</button></form>';
            echo '<span class="soft">' . h($r['file']) . ($r['active'] ? ' · <b>publicada</b>' : ' · sin publicar') . (!empty($r['playable']) ? ' · 🎮 jugable' : ' · solo escuchar') . ($url ? '' : ' · <b>archivo no encontrado en /music</b>') . '</span>';
            if ($url) echo '<audio controls preload="none" src="' . h($url) . '"></audio>';
            echo '</div><div class="acts">';
            foreach ([['top', '⤒', 'Al inicio'], ['up', '↑', 'Subir'], ['down', '↓', 'Bajar']] as [$d, $ic, $lb]) echo '<form method="post">' . $f . '<input type="hidden" name="a" value="trkmove"><input type="hidden" name="d" value="' . $d . '"><button aria-label="' . $lb . '">' . $ic . '</button></form>';
            echo '<form method="post">' . $f . '<input type="hidden" name="a" value="trkact">' . ($r['active'] ? '' : '<input type="hidden" name="r" value="1">') . '<button class="' . ($r['active'] ? '' : 'ok') . '">' . ($r['active'] ? 'Quitar de la lista' : 'Publicar') . '</button></form>';
            echo '<form method="post">' . $f . '<input type="hidden" name="a" value="trkplay">' . (!empty($r['playable']) ? '' : '<input type="hidden" name="r" value="1">') . '<button class="' . (!empty($r['playable']) ? '' : 'ok') . '">' . (!empty($r['playable']) ? 'Quitar jugable' : 'Hacer jugable') . '</button></form>';
            if (!$url) echo '<form method="post">' . $f . '<input type="hidden" name="a" value="trkdel"><button class="danger">Quitar registro</button></form>';
            echo '</div></div>';
        }
        $recs = q('SELECT p.id, p.name, p.pts, p.created, t.title FROM musica_pts p LEFT JOIN tracks t ON t.id = p.track ORDER BY p.created DESC LIMIT 60')->fetchAll();
        echo '<h2>Récords del minijuego (últimos 60)</h2>';
        if (!$recs) echo '<p class="empty">Todavía nadie guardó una marca.</p>';
        foreach ($recs as $r) echo '<div class="row"><div class="main"><b>' . h($r['name']) . ' · ' . (int)$r['pts'] . ' pts</b><small>' . h((string)$r['title']) . ' · ' . fdate((int)$r['created']) . '</small></div><div class="acts"><details><summary>Eliminar</summary><form method="post"><input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="a" value="ptsdel"><input type="hidden" name="id" value="' . (int)$r['id'] . '"><button class="danger">Sí, eliminar</button></form></details></div></div>';
    } elseif ($v === 'cv') {
        $files = media_files('cv', CV_EXTS);
        $cur = (string) setting_get('cv_file');
        echo '<h1>Currículum (CV)</h1><p class="soft">Deja tus CV (pdf, docx, doc u odt) en la carpeta <b>/cv</b> del proyecto y elige aquí cuál se publica en el botón «CV» de Contacto.</p>';
        if (!$files) echo '<p class="empty">No hay archivos en /cv todavía.</p>';
        foreach ($files as $fn) {
            $on = ($fn === $cur);
            echo '<div class="row' . ($on ? '' : ' off') . '"><div class="main"><b>' . h($fn) . '</b>' . ($on ? ' <span class="soft">· <b>publicado</b></span>' : '') . '</div><div class="acts"><form method="post"><input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="a" value="cvset"><input type="hidden" name="f" value="' . h($fn) . '"><button class="' . ($on ? '' : 'ok') . '"' . ($on ? ' disabled' : '') . '>' . ($on ? 'Publicado' : 'Publicar este') . '</button></form></div></div>';
        }
        if ($cur !== '') echo '<form method="post" class="box"><input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="a" value="cvset"><input type="hidden" name="f" value=""><button class="danger">No publicar ningún CV</button></form>';
    } else {
        echo '<h1>Cuenta</h1><form method="post" class="box"><input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="a" value="pass"><p class="soft">Usuario: <b>' . h(setting('admin_user')) . '</b></p><label>Clave actual<input type="password" name="cur" autocomplete="current-password" required></label><label>Clave nueva (mínimo 10 caracteres)<input type="password" name="n1" autocomplete="new-password" minlength="10" required></label><label>Repite la clave nueva<input type="password" name="n2" autocomplete="new-password" minlength="10" required></label><button class="ok">Cambiar clave</button></form>';
    }
    $body = ob_get_clean();
    render_page($v, $body, $flash, $pend, $unread, $csrf, $nonce);
} catch (Throwable $e) {
    error_log('[isla-panel] ' . $e->getMessage());
    http_response_code(500);
    echo 'Error del servidor. Si es la primera vez, ejecuta api/install.php?k=… (ver instrucciones).';
}

function css(string $nonce): string {
    return '<style nonce="' . $nonce . '">
:root{--bg:#fff8e8;--card:#fff;--ink:#14213d;--soft:#5b6479;--line:#14213d;--acc:#ffc300;--ok:#1f9d55;--bad:#d62839;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#111827;--card:#1b2437;--ink:#f4efe1;--soft:#a5afc4;--line:#f4efe1;--acc:#ffc300;--ok:#4ade80;--bad:#ff6b7a;color-scheme:dark}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:0 max(16px,env(safe-area-inset-left)) 48px}
.wrap{max-width:860px;margin:0 auto}header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 0 8px;flex-wrap:wrap}
header b{font-size:20px}header form{margin:0}
.tabs{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 18px}.tabs a{border:3px solid var(--line);border-radius:14px;padding:6px 14px;text-decoration:none;color:var(--ink);background:var(--card);font-weight:600;box-shadow:0 3px 0 var(--line)}
.tabs a.on{background:var(--acc);color:#14213d}.tabs.sub a{padding:4px 12px;box-shadow:none}.tabs em{font-style:normal;background:var(--bad);color:#fff;border-radius:99px;padding:0 8px;font-size:13px;margin-left:4px}
h1{font-size:26px;margin:8px 0 14px}h2{font-size:18px;margin:26px 0 8px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}.card{background:var(--card);border:3px solid var(--line);border-radius:16px;padding:12px 14px;box-shadow:0 4px 0 var(--line);display:flex;flex-direction:column}
.card b{font-size:28px;line-height:1.1}.card span{color:var(--soft);font-size:14px}
.bars{display:grid;gap:6px}.bar{display:grid;grid-template-columns:46px 1fr;align-items:center;gap:4px 10px;background:var(--card);border:2px solid var(--line);border-radius:10px;padding:5px 10px}
.bar i{display:block;min-height:12px;height:12px;background:var(--acc);border-radius:99px;border:2px solid var(--line)}.bar .n{grid-column:2;font-size:13px;color:var(--soft)}.bar .d{font-weight:600;font-size:14px}
.row{display:flex;gap:12px;justify-content:space-between;align-items:flex-start;background:var(--card);border:3px solid var(--line);border-radius:16px;padding:12px 14px;margin:10px 0;flex-wrap:wrap}
.row.unread{border-left-width:10px;border-left-color:var(--acc)}.row.off{opacity:.6}.row .main{flex:1 1 260px;min-width:0;overflow-wrap:anywhere}.row p{margin:4px 0}small,.soft{color:var(--soft)}
.acts{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-start}.acts form,.inline,.inl{margin:0}.inl{display:flex;gap:8px;flex-wrap:wrap}.inl input{flex:1 1 180px;min-width:0}details summary{cursor:pointer;list-style:none;border:2px solid var(--line);border-radius:10px;padding:5px 12px;font-weight:600}details[open] summary{margin-bottom:6px}
button{font:inherit;font-weight:600;border:2px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;padding:5px 12px;cursor:pointer}button.ok{background:var(--ok);color:#fff;border-color:var(--ok)}button.danger{background:var(--bad);color:#fff;border-color:var(--bad)}
.box{background:var(--card);border:3px solid var(--line);border-radius:16px;padding:14px;display:grid;gap:12px;max-width:460px;margin-bottom:20px}.box label{display:grid;gap:4px;font-weight:600}
input{font:inherit;padding:8px 10px;border:2px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);min-width:0;width:100%}
audio{display:block;width:100%;max-width:340px;margin-top:6px}.empty{color:var(--soft)}
.flash{background:var(--acc);color:#14213d;border:3px solid var(--line);border-radius:12px;padding:8px 14px;margin:6px 0 12px;font-weight:600}
.login{max-width:380px;margin:12vh auto 0}.err{color:var(--bad);font-weight:600}
</style>';
}

function render_login(string $err, string $csrf, string $nonce): void {
    echo '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Panel · Isla BNIS</title>' . css($nonce) . '</head><body><div class="login box"><h1>Panel Isla BNIS</h1>' . ($err ? '<p class="err">' . h($err) . '</p>' : '') . '<form method="post" class="box" style="border:0;padding:0;box-shadow:none;margin:0"><input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="a" value="login"><label>Usuario<input name="u" autocomplete="username" autofocus required></label><label>Clave<input type="password" name="p" autocomplete="current-password" required></label><button class="ok">Entrar</button></form></div></body></html>';
}

function render_page(string $v, string $body, string $flash, int $pend, int $unread, string $csrf, string $nonce): void {
    $tabs = ['resumen' => 'Resumen', 'ranking' => 'Ranking', 'carrera' => 'Carrera', 'enlaces' => 'Acortador', 'boveda' => 'Bóveda', 'torre' => 'Torre', 'mensajes' => 'Buzón', 'musica' => 'Música', 'cv' => 'CV', 'cuenta' => 'Cuenta'];
    echo '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Panel · Isla BNIS</title>' . css($nonce) . '</head><body><div class="wrap"><header><b>Panel · Isla BNIS</b><form method="post"><input type="hidden" name="csrf" value="' . h($csrf) . '"><input type="hidden" name="a" value="logout"><button>Salir</button></form></header><nav class="tabs">';
    foreach ($tabs as $k => $n) {
        $b = $k === 'ranking' && $pend ? ' <em>' . $pend . '</em>' : ($k === 'mensajes' && $unread ? ' <em>' . $unread . '</em>' : '');
        echo '<a href="?v=' . $k . '"' . ($k === $v ? ' class="on"' : '') . '>' . h($n) . $b . '</a>';
    }
    echo '</nav>' . ($flash ? '<div class="flash">' . h($flash) . '</div>' : '') . $body . '</div></body></html>';
}

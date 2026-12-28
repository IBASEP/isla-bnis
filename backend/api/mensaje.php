<?php
require __DIR__ . '/_boot.php';
guard(function () {
    only(['POST']);
    $b = read_json();
    if (!empty($b['web'])) json_out(['ok' => true]);          // campo trampa para bots
    ensure_mensajes();
    $kind  = (($b['kind'] ?? '') === 'feedback') ? 'feedback' : 'contacto';
    $name  = clean_text($b['name'] ?? '', 40);
    $email = clean_text($b['email'] ?? '', 80);
    $phone = clean_text($b['phone'] ?? '', 24);
    $msg   = clean_text($b['msg'] ?? '', $kind === 'feedback' ? 500 : 600);
    if ($kind === 'feedback') {
        // comentario final del juego: nombre y correo son opcionales
        $ext = ['si' => 'Sí', 'tal' => 'Tal vez', 'no' => 'No por ahora'][$b['ext'] ?? ''] ?? 'sin respuesta';
        if ($name === '') $name = 'Visitante';
        if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) $email = '';
        if (mb_strlen($msg) < 3) json_out(['error' => 'mensaje'], 422);
        $msg = '[Comentario final del juego · ¿Versión extendida? ' . $ext . '] ' . $msg;
        $phone = '';
    } else {
        if (mb_strlen($name) < 2) json_out(['error' => 'nombre'], 422);
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) json_out(['error' => 'correo'], 422);
        if ($phone !== '' && !preg_match('/^\+?[\d\s()\-]{6,24}$/', $phone)) json_out(['error' => 'telefono'], 422);
        if (mb_strlen($msg) < 3) json_out(['error' => 'mensaje'], 422);
    }
    if (!rate_ok('msg', 5, 3600)) json_out(['error' => 'limite'], 429);
    try {
        q('INSERT INTO mensajes (name, contact, email, phone, msg, is_read, created, ip_hash) VALUES (?, ?, ?, ?, ?, 0, ?, ?)',
            [$name, '', $email, $phone, $msg, time(), ip_hash()]);
    } catch (Throwable $e) {
        // tablas antiguas (utf8 de 3 bytes) no aceptan emojis: se reintenta sin ellos
        error_log('[isla] mensaje: ' . $e->getMessage());
        $strip = fn(string $t) => (string) preg_replace('/[\x{10000}-\x{10FFFF}]/u', '', $t);
        q('INSERT INTO mensajes (name, contact, email, phone, msg, is_read, created, ip_hash) VALUES (?, ?, ?, ?, ?, 0, ?, ?)',
            [$strip($name), '', $email, $phone, mb_substr($strip($msg), 0, 600), time(), ip_hash()]);
    }

    // aviso por correo al dueño (la dirección vive solo en api/config.php, nunca llega al navegador)
    $to = (string) cfg('notify_to', 'contact@isbastian.com');
    if ($to !== '' && function_exists('mail')) {
        $host = preg_replace('/^www\./', '', (string) ($_SERVER['HTTP_HOST'] ?? 'localhost'));
        $host = preg_replace('/[^a-z0-9.\-]/i', '', $host) ?: 'localhost';
        $subject = '=?UTF-8?B?' . base64_encode(($kind === 'feedback' ? 'Isla BNIS: comentario final de ' : 'Isla BNIS: mensaje de ') . $name) . '?=';
        $body = "Nombre: $name\r\nCorreo: $email\r\nTeléfono: " . ($phone !== '' ? $phone : '(no indicó)') . "\r\n\r\n$msg\r\n\r\n(También lo ves en el panel, pestaña Buzón.)\r\n";
        $headers = "From: Isla BNIS <isla@$host>\r\n" . ($email !== '' ? "Reply-To: $email\r\n" : '') . "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n";
        try { @mail($to, $subject, $body, $headers); } catch (Throwable $e) { error_log('[isla] mail: ' . $e->getMessage()); }
    }
    json_out(['ok' => true]);
});

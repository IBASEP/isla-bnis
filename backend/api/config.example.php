<?php
// Configuración privada. No se puede abrir desde el navegador (ver .htaccess).
if (!defined('ISLA')) { http_response_code(403); exit; }
return [
    'db_host'  => 'localhost',
    'db_name'  => 'isbastia_portafolio',
    'db_user'  => 'isbastia_user',
    'db_pass'  => 'isbastia_user_PASS',

    'admin_user' => 'bastian',
    'admin_hash' => 'PEGA_AQUI_EL_HASH_BCRYPT',   // hash de la clave inicial del panel (cámbiala en Cuenta)

    'salt'        => 'CAMBIA_ESTO_32_HEX',   // para anonimizar IPs
    'install_key' => 'CAMBIA_ESTA_CLAVE',    // clave para abrir api/install.php
    'notify_to'   => 'tu@correo.ejemplo',   // a este correo llega el aviso de cada mensaje del formulario (solo vive aquí, no se muestra en la web)
    'tz'          => 'America/Santiago',
    'uploads_url' => '/projects/portafolio/uploads/musica/',
];

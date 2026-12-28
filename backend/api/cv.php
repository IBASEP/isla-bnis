<?php
require __DIR__ . '/_boot.php';
guard(function () {
    only(['GET']);
    $f = (string) setting_get('cv_file');
    if ($f !== '' && is_file(media_dir('cv') . '/' . basename($f))) {
        json_out(['url' => media_url('cv') . rawurlencode(basename($f)), 'name' => basename($f)]);
    }
    json_out(['url' => null]);
});

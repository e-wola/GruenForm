<?php
// Dev router: serves clean URLs (/dachsanierung/ -> index.html) and the contact handler.
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$file = __DIR__ . '/../site' . $path;
if (is_file($file)) { return false; }
if (is_dir($file) && is_file(rtrim($file, '/') . '/index.html')) { readfile(rtrim($file, '/') . '/index.html'); return true; }
http_response_code(404); readfile(__DIR__ . '/../site/404.html');

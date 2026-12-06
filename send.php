<?php
// Envío del formulario de contacto de AutomatizaTuTrabajo.
// Recibe el formulario por POST y lo manda por correo desde el propio hosting.

$DESTINO   = 'automatizatutrabajo@outlook.com';
$REMITENTE = 'web@automatizatutrabajo.mx';

header('Content-Type: application/json; charset=utf-8');

function responder($codigo, $ok, $mensaje) {
    http_response_code($codigo);
    echo json_encode(['ok' => $ok, 'mensaje' => $mensaje]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(405, false, 'Método no permitido.');
}

// Campo trampa: las personas no lo ven; si llega relleno, es un robot.
if (!empty($_POST['sitio_web'])) {
    responder(200, true, 'Mensaje enviado.');
}

// Limpia saltos de línea para que nadie pueda inyectar cabeceras de correo.
function linea($texto) {
    return trim(str_replace(["\r", "\n", "%0a", "%0d"], ' ', (string) $texto));
}

$nombre  = mb_substr(linea($_POST['nombre'] ?? ''), 0, 120);
$correo  = mb_substr(linea($_POST['correo'] ?? ''), 0, 160);
$interes = mb_substr(linea($_POST['interes'] ?? ''), 0, 120);
$mensaje = mb_substr(trim((string) ($_POST['mensaje'] ?? '')), 0, 5000);

if ($nombre === '' || $mensaje === '' || !filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    responder(422, false, 'Faltan el nombre, un correo válido o el mensaje.');
}

$asunto = '[Web] ' . ($interes !== '' ? $interes : 'Contacto') . ' — ' . $nombre;
$cuerpo = "Nombre: $nombre\nCorreo: $correo\nInterés: $interes\n\n$mensaje\n";

$cabeceras = [
    'From: AutomatizaTuTrabajo <' . $REMITENTE . '>',
    'Reply-To: ' . $correo,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
];

$enviado = mail(
    $DESTINO,
    '=?UTF-8?B?' . base64_encode($asunto) . '?=',
    $cuerpo,
    implode("\r\n", $cabeceras),
    '-f' . $REMITENTE
);

if ($enviado) {
    responder(200, true, 'Mensaje enviado.');
}
responder(500, false, 'No se pudo enviar el mensaje.');

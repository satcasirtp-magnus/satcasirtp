<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['ok' => false, 'message' => 'Método no permitido.']);
}

$contentType = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));
if (strpos($contentType, 'application/json') !== 0) {
    respond(415, ['ok' => false, 'message' => 'Formato de solicitud no válido.']);
}

$raw = file_get_contents('php://input');
if ($raw === false || strlen($raw) > 12000) {
    respond(413, ['ok' => false, 'message' => 'La solicitud supera el tamaño permitido.']);
}

$data = json_decode($raw, true);
if (!is_array($data)) {
    respond(400, ['ok' => false, 'message' => 'No se pudieron leer los datos del formulario.']);
}

// Campo trampa para reducir envíos automatizados.
if (!empty($data['website'])) {
    respond(200, ['ok' => true]);
}

$clean = static function ($value): string {
    if (!is_string($value)) {
        return '';
    }
    $value = trim($value);
    $value = preg_replace('/[\x00-\x1F\x7F]/u', '', $value);
    return is_string($value) ? $value : '';
};

$nombre = $clean($data['nombre'] ?? '');
$dni = $clean($data['dni'] ?? '');
$area = $clean($data['area'] ?? '');
$telefono = $clean($data['telefono'] ?? '');
$correo = $clean($data['correo'] ?? '');
$telefonoDigitos = preg_replace('/\D/', '', $telefono) ?? '';

if ($nombre === '' || strlen($nombre) > 150 || $area === '' || strlen($area) > 120) {
    respond(422, ['ok' => false, 'message' => 'Completa el nombre y el área con datos válidos.']);
}
if (!preg_match('/^[0-9]{8}$/', $dni)) {
    respond(422, ['ok' => false, 'message' => 'El DNI debe tener exactamente 8 dígitos.']);
}
if (strlen($telefonoDigitos) < 9 || strlen($telefonoDigitos) > 15 || strlen($telefono) > 30) {
    respond(422, ['ok' => false, 'message' => 'Ingresa un teléfono válido con 9 a 15 dígitos.']);
}
if ($correo !== '' && (strlen($correo) > 254 || filter_var($correo, FILTER_VALIDATE_EMAIL) === false)) {
    respond(422, ['ok' => false, 'message' => 'El correo ingresado no tiene un formato válido.']);
}

$destinatario = 'satcasirtp@gmail.com';
$host = (string)($_SERVER['SERVER_NAME'] ?? 'localhost');
$host = strtolower((string)preg_replace('/[^a-z0-9.-]/i', '', $host));
$remitente = getenv('SATCAS_FROM_EMAIL') ?: ('no-reply@' . $host);
if (filter_var($remitente, FILTER_VALIDATE_EMAIL) === false || preg_match('/[\r\n]/', $remitente)) {
    respond(503, ['ok' => false, 'message' => 'El correo del hosting aún no está configurado.']);
}

$subject = 'Solicitud de afiliacion SATCAS IRTP';
$body = "Nueva solicitud de afiliación SATCAS IRTP\n\n"
    . "Nombre completo: {$nombre}\n"
    . "DNI: {$dni}\n"
    . "Área: {$area}\n"
    . "Teléfono: {$telefono}\n"
    . 'Correo: ' . ($correo !== '' ? $correo : 'No indicado') . "\n";

$headers = [
    'From: SATCAS IRTP <' . $remitente . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
];
if ($correo !== '') {
    $headers[] = 'Reply-To: ' . $correo;
}

$sent = mail($destinatario, $subject, $body, implode("\r\n", $headers));
if (!$sent) {
    respond(500, ['ok' => false, 'message' => 'El hosting no pudo enviar el correo. Inténtalo más tarde o escríbenos a satcasirtp@gmail.com.']);
}

respond(200, ['ok' => true]);

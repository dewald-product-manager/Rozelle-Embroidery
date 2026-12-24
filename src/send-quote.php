<?php
/* Receives the quote form and emails it to Rozelle with the uploaded artwork attached.
   For ordinary PHP hosting (cPanel). If this file is missing or mail fails, the form falls back to writing an email
   in the visitor's own mail app, so nobody is left without a way to send their request. */

const TO = 'info@rozelleembroidery.co.za';
const FROM = 'info@rozelleembroidery.co.za';      // the site's own address, so the mail is not marked as spam
const MAX_FILES = 5;
const MAX_SIZE = 10485760;                          // 10 MB a file
const MAX_TOTAL = 15728640;                         // 15 MB in all: about 21 MB once encoded, under most hosts' mail limit
const LIMITS = [[600, 3], [86400, 10]];             // per visitor: 3 in 10 minutes, 10 a day
const DAILY = 60;                                   // for the whole site, so a flood cannot fill the inbox
const TYPES = ['ai', 'eps', 'pdf', 'svg', 'cdr', 'png', 'jpg', 'jpeg', 'tif', 'tiff', 'bmp', 'wmf', 'psd', 'dst', 'emb', 'pes', 'exp', 'jef'];
// The first bytes each common type starts with, so a renamed program is not mailed on as a "logo". Pictures saved from
// the web often carry the wrong picture extension (a WebP named .jpg), so any picture passes for any picture type.
const PICTURE = ["\x89PNG", "\xFF\xD8\xFF", 'GIF8', 'BM', "II*\0", "MM\0*", 'RIFF'];
const MAGIC = ['png' => PICTURE, 'jpg' => PICTURE, 'jpeg' => PICTURE, 'bmp' => PICTURE, 'tif' => PICTURE, 'tiff' => PICTURE,
  'pdf' => ['%PDF'], 'ai' => ['%PDF', '%!PS'], 'eps' => ['%!PS', "\xC5\xD0\xD3\xC6"], 'psd' => ['8BPS']];
const PROGRAMS = ['MZ', "\x7FELF"];                 // Windows and Linux programs, refused whatever they are named

ini_set('display_errors', '0');                    // never print PHP warnings into the reply
ini_set('log_errors', '1');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
header_remove('X-Powered-By');

function done($ok, $why = '', $code = 200) { http_response_code($code); echo json_encode(['ok' => $ok, 'error' => $why]); exit; }
// One line of text: strings only, control characters (CR, LF, NUL, tab) removed, cut to length.
function line($k, $n = 200) { $v = $_POST[$k] ?? ''; return is_string($v) ? mb_substr(trim((string) preg_replace('/[\x00-\x1F\x7F]+/', ' ', mb_scrub($v, 'UTF-8'))), 0, $n) : ''; }
// RFC 2047 encoded words, always applied, so commas, quotes or angle brackets in a name cannot add an address.
function enc($s) { return implode("\r\n ", array_map(function ($p) { return '=?UTF-8?B?' . base64_encode($p) . '?='; }, mb_str_split($s, 11) ?: [''])); }
function starts($data, $sigs) { foreach ($sigs as $m) if (strncmp($data, $m, strlen($m)) === 0) return true; return false; }
// Count this request against a rate limit kept in small files outside the web root. Fails open if nothing is writable.
// The files are named by a keyed hash of the visitor's address, with a random key made on first use, so they cannot be read back.
function over($key, $limits) {
  foreach ([dirname(__DIR__) . '/.quote-limits', sys_get_temp_dir() . '/rozelle-quote-limits'] as $dir) {
    if (!is_dir($dir) && !@mkdir($dir, 0700, true)) continue;
    $salt = (string) @file_get_contents($dir . '/.salt');
    if (strlen($salt) < 32) {
      $salt = bin2hex(random_bytes(32));
      if (!@file_put_contents($dir . '/.salt', $salt, LOCK_EX)) continue;
      @file_put_contents($dir . '/.htaccess', "Require all denied\n"); // in case the folder ever sits inside the web root
    }
    $f = @fopen($dir . '/' . hash_hmac('sha256', $key, $salt) . '.json', 'c+');
    if (!$f) continue;
    flock($f, LOCK_EX);
    $now = time();
    $hits = array_values(array_filter((array) json_decode((string) stream_get_contents($f), true), function ($t) use ($now) { return is_int($t) && $t > $now - 86400; }));
    $over = false;
    foreach ($limits as [$span, $max]) if (count(array_filter($hits, function ($t) use ($now, $span) { return $t > $now - $span; })) >= $max) $over = true;
    if (!$over) $hits[] = $now;
    ftruncate($f, 0); rewind($f); fwrite($f, json_encode($hits)); flock($f, LOCK_UN); fclose($f);
    if (mt_rand(1, 50) === 1) foreach (glob($dir . '/*.json') ?: [] as $old) if (filemtime($old) < $now - 86400) @unlink($old);
    return $over;
  }
  return false;
}
set_exception_handler(function ($e) { error_log('send-quote: ' . $e->getMessage()); done(false, 'server', 500); });

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); done(false, 'method', 405); }
// Only this site's own pages may post here. Browsers send Origin with every POST (and Sec-Fetch-Site), and the form posts
// to its own host, so the Origin's host must be the one asked for. Checked against Host, so a staging address works too.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$own = $origin !== '' ? preg_replace('#^https?://#', '', $origin) === ($_SERVER['HTTP_HOST'] ?? '') : ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'same-origin';
if (!$own) done(false, 'origin', 403);
// Larger than post_max_size: PHP has dropped the fields and files, so say so rather than "missing".
if (!$_POST && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) done(false, 'too-large', 413);
if (line('website') !== '') done(true);              // the hidden field only robots fill in
$t = (int) line('t', 12);
if ($t > 0 && $t < 1500) done(true);                // sent within a second and a half of the page opening: a robot

$email = filter_var(line('email', 254), FILTER_VALIDATE_EMAIL);
$name = line('name', 120);
$org = line('org', 160);
$summary = is_string($_POST['summary'] ?? null) ? mb_substr(str_replace("\0", '', mb_scrub($_POST['summary'], 'UTF-8')), 0, 20000) : '';
if (!$email || $name === '' || trim($summary) === '') done(false, 'missing', 422);

/* Attachments: only the listed types, no larger than the limits, only real uploads, and the right first bytes. */
$parts = []; $total = 0;
$up = $_FILES['files'] ?? null;
if ($up && is_array($up['name'] ?? null)) {
  if (count($up['name']) > MAX_FILES) done(false, 'file', 422);
  foreach (array_keys($up['name']) as $i) {
    if ($up['error'][$i] === UPLOAD_ERR_NO_FILE) continue;
    if ($up['error'][$i] !== UPLOAD_ERR_OK || !is_uploaded_file($up['tmp_name'][$i])) done(false, 'upload', 422);
    $ext = strtolower(pathinfo((string) $up['name'][$i], PATHINFO_EXTENSION));
    $base = substr((string) preg_replace('/[^A-Za-z0-9._ -]/', '_', pathinfo(basename((string) $up['name'][$i]), PATHINFO_FILENAME)), 0, 80);
    $size = filesize($up['tmp_name'][$i]);
    if (!in_array($ext, TYPES, true) || $size > MAX_SIZE || ($total += $size) > MAX_TOTAL) done(false, 'file', 422);
    $data = file_get_contents($up['tmp_name'][$i]);
    $head = substr($data, 0, 1024);                  // a PDF or PostScript file may have a few bytes before its marker
    $ok = !array_key_exists($ext, MAGIC) || starts($data, MAGIC[$ext])
      || array_filter(MAGIC[$ext], function ($m) use ($head) { return $m[0] === '%' && strpos($head, $m) !== false; });
    if ($ext === 'svg') $ok = (bool) preg_match('/^(\xEF\xBB\xBF)?\s*</', $data);
    if (!$ok || starts($data, PROGRAMS)) done(false, 'file', 422);
    $parts[] = [($base !== '' ? $base : 'file') . '.' . $ext, $data];
  }
}

// Counted only for requests that would be sent, so a visitor who fixes a mistake is not locked out.
if (over('ip:' . ($_SERVER['REMOTE_ADDR'] ?? ''), LIMITS) || over('all', [[86400, DAILY]])) { header('Retry-After: 600'); done(false, 'busy', 429); }

$subject = 'Quote request from ' . mb_substr($org !== '' ? $org : $name, 0, 60);
$b = 'rz' . bin2hex(random_bytes(12));
$headers = implode("\r\n", [
  'From: Rozelle website <' . FROM . '>',
  'Reply-To: ' . enc($name) . ' <' . $email . '>',
  'MIME-Version: 1.0',
  'Content-Type: multipart/mixed; boundary="' . $b . '"',
]);
$body = "--$b\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
  . chunk_split(base64_encode("A quote request from the website.\r\n\r\n" . preg_replace('/\r\n?|\n/', "\r\n", $summary)));
foreach ($parts as [$file, $data]) {
  $body .= "--$b\r\nContent-Type: application/octet-stream; name=\"$file\"\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"$file\"\r\n\r\n" . chunk_split(base64_encode($data));
}
$body .= "--$b--\r\n";

if (!mail(TO, enc($subject), $body, $headers, '-f' . FROM)) done(false, 'mail', 502);
done(true);

<?php
class JWT {
    private static $secret_key;
    private static $algorithm = 'HS256';

    private static function getSecretKey() {
        if (self::$secret_key === null) {
            $secret = getenv('JWT_SECRET') ?: null;
            if (!$secret || strlen($secret) < 32) {
                throw new RuntimeException("JWT_SECRET missing or too short (min. 32 characters).");
            }
            self::$secret_key = $secret;
        }
        return self::$secret_key;
    }

    public static function encode($payload) {
        $header = json_encode(['typ' => 'JWT', 'alg' => self::$algorithm]);
        $payload['iat'] = time();
        $payload['exp'] = time() + (24 * 60 * 60); // 24 Stunden gültig
        
        $base64UrlHeader = self::base64UrlEncode($header);
        $base64UrlPayload = self::base64UrlEncode(json_encode($payload));
        
        $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, self::getSecretKey(), true);
        $base64UrlSignature = self::base64UrlEncode($signature);
        
        return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
    }

    public static function decode($jwt) {
        $tokenParts = explode('.', $jwt);
        
        if (count($tokenParts) !== 3) {
            return false;
        }
        
        $base64UrlHeader = $tokenParts[0];
        $base64UrlPayload = $tokenParts[1];
        $signatureProvided = $tokenParts[2];
        
        $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, self::getSecretKey(), true);
        $base64UrlSignature = self::base64UrlEncode($signature);

        if ($base64UrlSignature !== $signatureProvided) {
            return false;
        }

        $payload = base64_decode(str_replace(['-', '_'], ['+', '/'], $base64UrlPayload));
        $payloadData = json_decode($payload, true);

        if (!isset($payloadData['exp']) || time() >= $payloadData['exp']) {
            return false;
        }
        
        return $payloadData;
    }

    private static function base64UrlEncode($text) {
        return str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($text));
    }
}
?>

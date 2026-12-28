<?php

namespace App\Support;

// Makes an uploaded photo small enough for the list and the PDF.
class Photo
{
    private const MAX_SIDE = 1600;

    // Returns null when the image cannot be read.
    public static function toJpeg(string $bytes): ?string
    {
        $source = @imagecreatefromstring($bytes);
        if (! $source) {
            return null;
        }

        $width = imagesx($source);
        $height = imagesy($source);
        $scale = min(1, self::MAX_SIDE / max($width, $height));
        $newWidth = max(1, (int) round($width * $scale));
        $newHeight = max(1, (int) round($height * $scale));

        // JPEG has no transparency, so see-through parts become white.
        $photo = imagecreatetruecolor($newWidth, $newHeight);
        imagefill($photo, 0, 0, imagecolorallocate($photo, 255, 255, 255));
        imagecopyresampled($photo, $source, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);

        $angle = match (self::orientation($bytes)) {
            3 => 180,
            6 => 270,
            8 => 90,
            default => 0,
        };
        if ($angle) {
            $photo = imagerotate($photo, $angle, 0);
        }

        ob_start();
        imagejpeg($photo, null, 82);

        return ob_get_clean() ?: null;
    }

    // Phones often save a photo sideways, with a note in the file that says how to turn it.
    // The new file loses that note, so the photo is turned here. This reads the note directly
    // because PHP's exif extension is off by default on Windows.
    private static function orientation(string $bytes): int
    {
        if (! str_starts_with($bytes, "\xFF\xD8")) {
            return 1;
        }

        $length = strlen($bytes);
        for ($at = 2; $at + 4 <= $length && $bytes[$at] === "\xFF"; $at += 2 + $size) {
            $marker = ord($bytes[$at + 1]);
            $size = unpack('n', $bytes, $at + 2)[1];
            if ($marker === 0xDA || $size < 2) {
                break; // The picture itself starts here.
            }
            if ($marker === 0xE1 && substr($bytes, $at + 4, 6) === "Exif\0\0") {
                return self::readOrientation(substr($bytes, $at + 10, $size - 8));
            }
        }

        return 1;
    }

    private static function readOrientation(string $exif): int
    {
        if (strlen($exif) < 8) {
            return 1;
        }

        [$short, $long] = str_starts_with($exif, 'II') ? ['v', 'V'] : ['n', 'N'];
        $start = unpack($long, $exif, 4)[1];
        if ($start + 2 > strlen($exif)) {
            return 1;
        }

        $count = unpack($short, $exif, $start)[1];
        for ($i = 0; $i < $count; $i++) {
            $entry = $start + 2 + $i * 12;
            if ($entry + 12 > strlen($exif)) {
                break;
            }
            if (unpack($short, $exif, $entry)[1] === 0x0112) {
                return unpack($short, $exif, $entry + 8)[1];
            }
        }

        return 1;
    }
}

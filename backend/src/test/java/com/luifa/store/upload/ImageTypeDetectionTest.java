package com.luifa.store.upload;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/** Pruebas del detector de formato de imagen (por la "firma" de los primeros bytes del archivo). */
class ImageTypeDetectionTest {

    /** Arma un arreglo de 32 bytes que empieza con los bytes dados (el resto en cero). */
    private static byte[] padded(int... head) {
        byte[] bytes = new byte[32];
        for (int i = 0; i < head.length; i++) {
            bytes[i] = (byte) head[i];
        }
        return bytes;
    }

    @Test
    void detectsRealImageFormats() {
        assertEquals("jpg", ImageStorageService.detectType(padded(0xFF, 0xD8, 0xFF, 0xE0))[0]);
        assertEquals("png", ImageStorageService.detectType(padded(0x89, 'P', 'N', 'G'))[0]);
        assertEquals("gif", ImageStorageService.detectType(padded('G', 'I', 'F', '8'))[0]);
        assertEquals("webp", ImageStorageService.detectType(
                padded('R', 'I', 'F', 'F', 0, 0, 0, 0, 'W', 'E', 'B', 'P'))[0]);
    }

    @Test
    void rejectsEverythingElse() {
        // Un HTML con un script, o un archivo vacío, no son imágenes.
        assertNull(ImageStorageService.detectType("<html><script>alert(1)</script></html>".getBytes()));
        assertNull(ImageStorageService.detectType(new byte[4]));
    }
}

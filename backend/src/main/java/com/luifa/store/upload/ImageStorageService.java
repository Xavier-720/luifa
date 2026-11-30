package com.luifa.store.upload;

import com.luifa.store.common.BusinessException;
import com.luifa.store.config.AppProperties;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URI;
import java.util.UUID;

/**
 * Sube las fotos de los productos al Storage de Supabase (un "bucket" público de archivos).
 * La clave secreta de Supabase vive solo en el servidor: el navegador nunca la ve. El panel admin le manda
 * el archivo a nuestra API, y es la API quien lo sube a Supabase y devuelve la URL pública resultante.
 */
@Slf4j
@Service
public class ImageStorageService {

    private static final long MAX_BYTES = 5L * 1024 * 1024;   // 5 MB

    private final AppProperties.Storage config;
    private final RestClient client = RestClient.create();    // cliente HTTP para llamar a la API de Supabase

    public ImageStorageService(AppProperties props) {
        this.config = props.storage();
    }

    /** ¿Están cargadas SUPABASE_URL y SUPABASE_SERVICE_KEY? Si no, la subida de archivos no está disponible. */
    public boolean isConfigured() {
        return config != null
                && config.supabaseUrl() != null && !config.supabaseUrl().isBlank()
                && config.supabaseKey() != null && !config.supabaseKey().isBlank();
    }

    /** Valida el archivo, lo sube a Supabase y devuelve su URL pública. */
    public String upload(MultipartFile file) {
        if (!isConfigured()) {
            throw new BusinessException(HttpStatus.SERVICE_UNAVAILABLE,
                    "La subida de imágenes no está configurada. Pegá la URL de la imagen o configurá SUPABASE_URL y SUPABASE_SERVICE_KEY.");
        }
        if (file == null || file.isEmpty()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "No se recibió ningún archivo");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new BusinessException(HttpStatus.PAYLOAD_TOO_LARGE, "La imagen supera los 5 MB");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "No se pudo leer el archivo");
        }

        String[] type = detectType(bytes);   // [extensión, content-type] según el contenido real del archivo
        if (type == null) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Formato no permitido. Usá JPG, PNG, WEBP o GIF.");
        }

        String base = trimSlash(config.supabaseUrl());
        // Nombre aleatorio (UUID): evita pisar archivos existentes y no depende del nombre que mande el usuario.
        String objectPath = "products/" + UUID.randomUUID() + "." + type[0];
        String key = config.supabaseKey().trim();

        try {
            client.post()
                    .uri(URI.create(base + "/storage/v1/object/" + config.bucket() + "/" + objectPath))
                    .headers(h -> {
                        h.set("apikey", key);
                        // Las claves "legacy" de Supabase son JWT (empiezan con "eyJ") y también van como Bearer.
                        // Las nuevas (sb_secret_...) se envían solo en el header apikey.
                        if (key.startsWith("eyJ")) {
                            h.setBearerAuth(key);
                        }
                        h.set("x-upsert", "false");   // nunca sobrescribir un archivo existente
                    })
                    .contentType(MediaType.parseMediaType(type[1]))
                    .body(bytes)
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientException e) {
            log.error("Falló la subida a Supabase Storage", e);
            throw new BusinessException(HttpStatus.BAD_GATEWAY,
                    "No se pudo subir la imagen al almacenamiento. Revisá la configuración de Supabase.");
        }

        // URL pública del archivo recién subido (el bucket tiene que estar marcado como público).
        return base + "/storage/v1/object/public/" + config.bucket() + "/" + objectPath;
    }

    /**
     * Reconoce el formato mirando los primeros bytes del archivo (su "firma"), sin confiar en el Content-Type
     * ni en la extensión que manda el cliente, que se pueden falsificar. Así no se puede subir, por ejemplo, un
     * HTML o un script disfrazado de imagen. Devuelve null si no es JPG, PNG, GIF ni WEBP.
     */
    static String[] detectType(byte[] b) {
        if (b.length > 12) {
            if ((b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
                return new String[]{"jpg", "image/jpeg"};
            }
            if ((b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') {
                return new String[]{"png", "image/png"};
            }
            if (b[0] == 'G' && b[1] == 'I' && b[2] == 'F' && b[3] == '8') {
                return new String[]{"gif", "image/gif"};
            }
            // WEBP: empieza con "RIFF", 4 bytes de tamaño, y luego "WEBP".
            if (b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                    && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
                return new String[]{"webp", "image/webp"};
            }
        }
        return null;
    }

    private static String trimSlash(String url) {
        return url.trim().replaceAll("/+$", "");
    }
}

package com.luifa.store.upload;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

/** Subida de fotos de productos desde el panel admin: POST /api/admin/uploads (solo ADMIN). */
@RestController
@RequestMapping("/api/admin/uploads")
@RequiredArgsConstructor
public class AdminUploadController {

    private final ImageStorageService storage;

    /** Recibe el archivo (multipart/form-data, campo "file") y devuelve {"url": "..."} con la dirección pública. */
    @PostMapping
    public Map<String, String> upload(@RequestParam("file") MultipartFile file) {
        return Map.of("url", storage.upload(file));
    }
}

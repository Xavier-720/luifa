package com.luifa.store.content;

import com.fasterxml.jackson.databind.JsonNode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

/**
 * Contenido editable de la tienda.
 *   - GET  /api/content        (público): lo lee la tienda para mostrar textos e imágenes.
 *   - PUT  /api/admin/content  (solo ADMIN): lo reemplaza el panel de administración.
 */
@RestController
@RequiredArgsConstructor
public class SiteContentController {

    private final SiteContentService service;

    @GetMapping("/api/content")
    public JsonNode get() {
        return service.get();
    }

    @PutMapping("/api/admin/content")
    public JsonNode save(@RequestBody JsonNode data) {
        return service.save(data);
    }
}

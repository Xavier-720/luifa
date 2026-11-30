package com.luifa.store.content;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.luifa.store.common.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

/**
 * Lee y guarda el contenido editable de la tienda.
 * El JSON lo arma el panel admin; el backend solo lo valida y lo persiste.
 */
@Service
@RequiredArgsConstructor
public class SiteContentService {

    private final SiteContentRepository repository;
    private final ObjectMapper objectMapper;

    /** Devuelve el contenido guardado o un objeto vacío si todavía no se editó nada. */
    @Transactional(readOnly = true)
    public JsonNode get() {
        return repository.findById(1L)
                .map(SiteContent::getData)
                .filter(data -> data != null && !data.isNull())
                .orElseGet(objectMapper::createObjectNode);
    }

    /** Reemplaza todo el documento de contenido (el panel manda el objeto completo). */
    @Transactional
    public JsonNode save(JsonNode data) {
        if (data == null || !data.isObject()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "El contenido debe ser un objeto JSON");
        }
        // Límite defensivo: el contenido son textos e imágenes, no debería acercarse a este tamaño.
        if (data.toString().length() > 2_000_000) {
            throw new BusinessException(HttpStatus.PAYLOAD_TOO_LARGE, "El contenido es demasiado grande");
        }

        SiteContent content = repository.findById(1L).orElseGet(() -> {
            SiteContent created = new SiteContent();
            created.setId(1L);
            return created;
        });
        content.setData((ObjectNode) data);
        content.setUpdatedAt(Instant.now());
        return repository.save(content).getData();
    }
}

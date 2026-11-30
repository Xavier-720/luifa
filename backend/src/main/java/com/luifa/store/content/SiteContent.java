package com.luifa.store.content;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import com.fasterxml.jackson.databind.JsonNode;

import java.time.Instant;

/**
 * Contenido editable de la tienda (textos, imágenes, secciones, opiniones, etc.). Tabla "site_content".
 *
 * Se guarda como UN solo documento JSON en la fila id = 1. Así el panel admin puede editar cualquier
 * parte de la página sin crear una tabla por cada texto. El frontend tiene los valores por defecto y
 * los combina con este JSON: si un campo no está guardado, se usa el valor por defecto.
 */
@Entity
@Table(name = "site_content")
@Getter
@Setter
@NoArgsConstructor
public class SiteContent {

    /** Siempre 1: la tienda tiene un único documento de contenido. */
    @Id
    private Long id = 1L;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, columnDefinition = "jsonb")
    private JsonNode data;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();
}

package com.luifa.store.mystery;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/**
 * Una "Mystery Box" (caja sorpresa) que se vende a precio fijo. Tabla "mystery_boxes".
 * Cada caja es un "pack": cantidad de camisetas y precio. El texto de la sección se edita desde
 * el contenido del sitio (panel admin > Contenido).
 */
@Entity
@Table(name = "mystery_boxes")
@Getter
@Setter
@NoArgsConstructor
public class MysteryBox {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false)
    private long price;

    /** Cantidad de camisetas que trae la caja. */
    @Column(nullable = false)
    private int qty = 1;

    /** Etiqueta corta de la caja: STARTER, POPULAR, PREMIUM... */
    @Column(nullable = false, length = 40)
    private String badge = "";

    /** Destacada: se muestra con la etiqueta "Más elegido". */
    @Column(nullable = false)
    private boolean featured;

    /** Posición en la tienda (se cambia desde el panel). */
    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();
}

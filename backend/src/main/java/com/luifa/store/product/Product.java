package com.luifa.store.product;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Una camiseta del catálogo. Corresponde a la tabla "products".
 *
 * El modelo sigue la información que muestra la tienda:
 *   - tipo: FUTBOL, BASQUET, MLB, NFL, NHL o STREET (ver ProductType).
 *   - prenda / dorsal / versión: "BOCA", "RIQUELME 10", "RETRO"...
 *   - precio de venta y precio de lista (si hay precio de lista, la tienda calcula el descuento).
 *   - talles disponibles y talles con últimas unidades.
 *   - fotos (frente, dorso y las que se quieran sumar).
 */
@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Código interno visible en la ficha y en los mensajes de WhatsApp ("010", "L-AB12C"...). */
    @Column(nullable = false, unique = true, length = 40)
    private String code;

    @Column(nullable = false, length = 160)
    private String name;

    /** FUTBOL | BASQUET | MLB | NFL | NHL | STREET */
    @Column(nullable = false, length = 20)
    private String type;

    /** Equipo o selección ("BOCA", "LAKERS", "ARGENTINA"). */
    @Column(nullable = false, length = 80)
    private String shirt = "";

    /** Nombre y número del dorso ("RIQUELME 10"). */
    @Column(name = "number_name", nullable = false, length = 80)
    private String numberName = "";

    /** Versión de la camiseta ("TITULAR", "SUPLENTE", "RETRO", "PLAYER", "FAN"). */
    @Column(nullable = false, length = 60)
    private String version = "";

    @Column(nullable = false, length = 2000)
    private String description = "";

    /** Precio de venta en pesos, sin decimales. */
    @Column(nullable = false)
    private long price;

    /** Precio anterior para mostrarlo tachado; null = sin descuento. */
    @Column(name = "list_price")
    private Long listPrice;

    /**
     * Fotos del producto, en orden. La primera es la principal y la segunda se muestra al pasar el mouse.
     * Se guarda como JSON (jsonb) para no crear una tabla extra solo para URLs.
     */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, columnDefinition = "jsonb")
    private List<String> images = new ArrayList<>();

    /** Talles disponibles: S, M, L, XL, XXL, 3XL, 4XL. */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, columnDefinition = "jsonb")
    private List<String> sizes = new ArrayList<>();

    /** Talles con últimas unidades (se muestran con la etiqueta "ÚLTIMA"). */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "last_units", nullable = false, columnDefinition = "jsonb")
    private List<String> lastUnits = new ArrayList<>();

    /** true = agotada. También queda agotada si no tiene ningún talle disponible. */
    @Column(nullable = false)
    private boolean soldOut;

    /** Destacada: se muestra primero dentro de su tipo. */
    @Column(nullable = false)
    private boolean featured;

    /** Posición en la tienda; se cambia arrastrando filas en el panel admin. */
    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    /** false = "eliminada": no se muestra en la tienda, pero se puede reactivar desde el panel. */
    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    /** Descuento calculado (0 si no hay precio de lista mayor al precio de venta). */
    @Transient
    public int getDiscount() {
        if (listPrice == null || listPrice <= price) {
            return 0;
        }
        return (int) Math.round((1 - (double) price / listPrice) * 100);
    }

    /** Una camiseta sin talles disponibles se considera agotada, aunque el campo soldOut esté en false. */
    @Transient
    public boolean isAvailable() {
        return !soldOut && sizes != null && !sizes.isEmpty();
    }

    @PreUpdate
    void touch() {
        this.updatedAt = Instant.now();
    }
}

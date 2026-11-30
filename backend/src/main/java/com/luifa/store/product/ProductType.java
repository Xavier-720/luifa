package com.luifa.store.product;

import java.text.Normalizer;
import java.util.Locale;
import java.util.Set;

/**
 * Tipos de camiseta que entiende la tienda.
 *
 * Fútbol y básquet son los principales, pero el catálogo real también incluye béisbol (MLB),
 * fútbol americano (NFL), hockey (NHL) y streetwear. Tenerlos acá evita repetir la lista en el
 * servicio, el importador y el formulario del panel.
 */
public final class ProductType {

    /** Valores válidos, siempre en mayúsculas y sin acentos. */
    public static final Set<String> ALL = Set.of("FUTBOL", "BASQUET", "MLB", "NFL", "NHL", "STREET");

    private ProductType() {
    }

    /**
     * Normaliza un tipo escrito por el usuario: "fútbol" → "FUTBOL", "básquet" → "BASQUET",
     * "street" → "STREET". Si llega un valor desconocido se usa FUTBOL como valor seguro
     * (la validación del DTO ya rechaza los tipos inválidos antes de llegar acá).
     */
    public static String normalize(String type) {
        String value = type == null ? "" : Normalizer.normalize(type.trim(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toUpperCase(Locale.ROOT);
        if (value.startsWith("BASQ")) return "BASQUET";
        if (value.startsWith("FUT")) return "FUTBOL";
        return ALL.contains(value) ? value : "FUTBOL";
    }
}

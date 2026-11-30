package com.luifa.store.product;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

/**
 * DTOs de productos: el JSON que entra (ProductRequest) y sale (ProductResponse) de la API.
 * Las validaciones se ejecutan solas cuando el controlador recibe el objeto con @Valid.
 */
public final class ProductDtos {

    private ProductDtos() {
    }

    /** Datos que envía el panel admin para crear o editar una camiseta. */
    public record ProductRequest(
            @Size(max = 40) String code,
            @NotBlank(message = "El nombre es obligatorio") @Size(max = 160) String name,
            @NotBlank(message = "Elegí un tipo de camiseta")
            @Pattern(
                    regexp = "^(?i)(futbol|fútbol|basquet|básquet|mlb|nfl|nhl|street)$",
                    message = "Tipo inválido: usá Fútbol, Básquet, MLB, NFL, NHL o Street")
            String type,
            @Size(max = 80) String shirt,
            @Size(max = 80) String numberName,
            @Size(max = 60) String version,
            @Size(max = 2000) String description,
            @NotNull(message = "El precio es obligatorio") @Positive(message = "El precio debe ser mayor a 0")
            @Max(value = 100_000_000, message = "El precio es demasiado alto") Long price,
            @Positive @Max(value = 100_000_000, message = "El precio de lista es demasiado alto") Long listPrice,
            @Size(max = 8, message = "Máximo 8 fotos por camiseta")
            List<@Pattern(regexp = "^(https?://|/)\\S{1,1000}$", message = "Hay una URL de imagen inválida") String> images,
            @Size(max = 7) List<@Pattern(regexp = "^(S|M|L|XL|XXL|3XL|4XL)$", message = "Talle inválido") String> sizes,
            @Size(max = 7) List<@Pattern(regexp = "^(S|M|L|XL|XXL|3XL|4XL)$", message = "Talle inválido") String> lastUnits,
            Boolean soldOut,
            Boolean featured,
            Boolean active) {
    }

    /** Importación masiva: una lista de camisetas para crear de una vez. */
    public record BulkImportRequest(
            @NotEmpty(message = "No hay productos para importar")
            @Size(max = 500, message = "Máximo 500 productos por importación")
            List<@Valid ProductRequest> products) {
    }

    /** Nuevo orden de los productos: los ids en la secuencia en que deben aparecer. */
    public record ReorderRequest(@NotEmpty @Size(max = 2000) List<Long> ids) {
    }

    /** Activar o desactivar un producto sin borrarlo (baja/alta lógica desde el panel). */
    public record ActiveRequest(@NotNull Boolean active) {
    }

    /** Lo que devuelve la API para cada camiseta. */
    public record ProductResponse(
            Long id,
            String code,
            String name,
            String type,
            String shirt,
            String numberName,
            String version,
            String description,
            long price,
            Long listPrice,
            int discount,
            List<String> images,
            List<String> sizes,
            List<String> lastUnits,
            boolean soldOut,
            boolean featured,
            boolean active) {

        public static ProductResponse from(Product p) {
            return new ProductResponse(
                    p.getId(), p.getCode(), p.getName(), p.getType(), p.getShirt(), p.getNumberName(),
                    p.getVersion(), p.getDescription(), p.getPrice(), p.getListPrice(), p.getDiscount(),
                    List.copyOf(p.getImages()), List.copyOf(p.getSizes()), List.copyOf(p.getLastUnits()),
                    !p.isAvailable(), p.isFeatured(), p.isActive());
        }
    }
}

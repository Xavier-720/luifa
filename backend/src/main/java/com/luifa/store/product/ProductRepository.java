package com.luifa.store.product;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

/** Acceso a la tabla "products" (Spring Data genera la implementación; ver UserRepository). */
public interface ProductRepository extends JpaRepository<Product, Long> {

    /** Catálogo visible en la tienda: solo activos, destacados primero y luego por posición manual. */
    List<Product> findByActiveTrueOrderByFeaturedDescSortOrderAscIdAsc();

    /** Todos los productos (incluidos los desactivados), en el orden del panel admin. */
    List<Product> findAllByOrderBySortOrderAscIdAsc();

    /** Busca por código sin importar mayúsculas/minúsculas (los códigos son visibles para el cliente). */
    Optional<Product> findByCodeIgnoreCase(String code);

    /** ¿Ya existe este código? Se usa para no repetirlo al crear o importar. */
    boolean existsByCodeIgnoreCase(String code);

    /** Cantidad de productos activos (para el dashboard). */
    long countByActiveTrue();

    /** Productos activos creados desde una fecha (para "nuevos este mes"). */
    long countByActiveTrueAndCreatedAtAfter(Instant since);

    /** Mayor posición usada hasta ahora: un producto nuevo se agrega al final (máximo + 1). */
    @Query("select coalesce(max(p.sortOrder), 0) from Product p")
    int maxSortOrder();
}

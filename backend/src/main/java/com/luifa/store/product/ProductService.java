package com.luifa.store.product;

import com.luifa.store.common.BusinessException;
import com.luifa.store.common.NotFoundException;
import com.luifa.store.product.ProductDtos.ProductRequest;
import com.luifa.store.product.ProductDtos.ProductResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Lógica de negocio de los productos: listar el catálogo, crear, editar, eliminar, importar y reordenar.
 * (Ver AuthService para la explicación de @Service, @RequiredArgsConstructor y @Transactional.)
 */
@Service
@RequiredArgsConstructor
public class ProductService {

    /** Orden "natural" de los talles, para mostrarlos siempre de menor a mayor. */
    private static final List<String> SIZE_ORDER = List.of("XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL");

    private final ProductRepository repository;

    /** Catálogo visible en la tienda: solo activos, destacados primero y después el orden manual. */
    @Transactional(readOnly = true)
    public List<ProductResponse> list() {
        return repository.findByActiveTrueOrderByFeaturedDescSortOrderAscIdAsc().stream()
                .map(ProductResponse::from)
                .toList();
    }

    /** Listado completo para el panel: incluye los desactivados (para poder reactivarlos). */
    @Transactional(readOnly = true)
    public List<ProductResponse> adminList() {
        return repository.findAllByOrderBySortOrderAscIdAsc().stream()
                .map(ProductResponse::from)
                .toList();
    }

    /** Crea un producto nuevo y lo ubica al final de la lista. */
    @Transactional
    public ProductResponse create(ProductRequest req) {
        Product product = new Product();
        apply(product, req);
        product.setCode(resolveCode(req.code(), null));
        product.setSortOrder(repository.maxSortOrder() + 1);
        return ProductResponse.from(repository.save(product));
    }

    /** Edita un producto existente (no hace falta llamar a save: JPA detecta los cambios al cerrar la transacción). */
    @Transactional
    public ProductResponse update(Long id, ProductRequest req) {
        Product product = find(id);
        apply(product, req);
        product.setCode(resolveCode(req.code(), product));
        return ProductResponse.from(product);
    }

    /** Activa o desactiva un producto (baja lógica: los pedidos viejos conservan nombre y precio). */
    @Transactional
    public ProductResponse setActive(Long id, boolean active) {
        Product product = find(id);
        product.setActive(active);
        return ProductResponse.from(product);
    }

    /** Importación masiva: todo o nada (si un producto falla, ninguno se guarda). */
    @Transactional
    public List<ProductResponse> bulkCreate(List<ProductRequest> requests) {
        int next = repository.maxSortOrder();
        List<Product> created = new ArrayList<>();
        for (ProductRequest req : requests) {
            Product product = new Product();
            apply(product, req);
            product.setCode(resolveCode(req.code(), null));
            product.setSortOrder(++next);
            created.add(product);
        }
        return repository.saveAll(created).stream().map(ProductResponse::from).toList();
    }

    /** Guarda el orden elegido con drag & drop: la posición en la lista pasa a ser el sort_order. */
    @Transactional
    public void reorder(List<Long> ids) {
        Map<Long, Product> byId = repository.findAllById(ids).stream()
                .collect(Collectors.toMap(Product::getId, Function.identity()));
        int position = 1;
        for (Long id : ids) {
            Product p = byId.get(id);
            if (p != null) {
                p.setSortOrder(position++);
            }
        }
    }

    private Product find(Long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Producto no encontrado"));
    }

    /**
     * Devuelve un código único para el producto. Si el usuario no escribió uno, se genera el siguiente
     * número (001, 002...). Si escribió uno, se valida que no lo esté usando otro producto.
     */
    private String resolveCode(String rawCode, Product current) {
        String code = rawCode == null ? "" : rawCode.trim().toUpperCase(Locale.ROOT);
        if (code.isEmpty()) {
            return nextNumericCode();
        }
        repository.findByCodeIgnoreCase(code)
                .filter(other -> current == null || !other.getId().equals(current.getId()))
                .ifPresent(other -> {
                    throw new BusinessException(HttpStatus.CONFLICT, "Ya existe un producto con el código " + code);
                });
        return code;
    }

    /** Genera el siguiente código numérico de 3 dígitos a partir de los que ya existen (001, 002...). */
    private String nextNumericCode() {
        long max = 0;
        for (Product p : repository.findAll()) {
            String code = p.getCode();
            if (code != null && code.matches("\\d{1,9}")) {
                max = Math.max(max, Long.parseLong(code));
            }
        }
        return String.format("%03d", max + 1);
    }

    /** Copia los datos del formulario al producto, normalizándolos (espacios, mayúsculas, valores por defecto). */
    private void apply(Product p, ProductRequest r) {
        p.setName(r.name().trim());
        p.setType(ProductType.normalize(r.type()));
        p.setShirt(trimToEmpty(r.shirt()));
        p.setNumberName(trimToEmpty(r.numberName()));
        p.setVersion(trimToEmpty(r.version()));
        p.setDescription(trimToEmpty(r.description()));
        p.setPrice(r.price());
        // Un "precio de lista" menor o igual al actual no es un descuento: se descarta.
        p.setListPrice(r.listPrice() != null && r.listPrice() > r.price() ? r.listPrice() : null);
        p.setImages(clean(r.images()));
        List<String> sizes = sortSizes(clean(r.sizes()));
        p.setSizes(sizes);
        // Las "últimas unidades" solo tienen sentido en talles que realmente existen.
        p.setLastUnits(clean(r.lastUnits()).stream().filter(sizes::contains).toList());
        if (r.soldOut() != null) {
            p.setSoldOut(r.soldOut());
        } else if (p.getId() == null) {
            p.setSoldOut(false);
        }
        if (r.featured() != null) {
            p.setFeatured(r.featured());
        }
        if (r.active() != null) {
            p.setActive(r.active());
        }
    }

    /** Ordena los talles de S a 4XL. */
    private static List<String> sortSizes(List<String> sizes) {
        List<String> sorted = new ArrayList<>(sizes);
        sorted.sort((a, b) -> Integer.compare(SIZE_ORDER.indexOf(a), SIZE_ORDER.indexOf(b)));
        return sorted;
    }

    /** Limpia una lista de textos: quita vacíos y espacios y elimina repetidos. */
    private static List<String> clean(List<String> values) {
        if (values == null) {
            return new ArrayList<>();
        }
        return new ArrayList<>(values.stream()
                .filter(v -> v != null && !v.isBlank())
                .map(String::trim)
                .distinct()
                .toList());
    }

    private static String trimToEmpty(String value) {
        return value == null ? "" : value.trim();
    }
}

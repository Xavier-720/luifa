package com.luifa.store.product;

import com.luifa.store.product.ProductDtos.ActiveRequest;
import com.luifa.store.product.ProductDtos.BulkImportRequest;
import com.luifa.store.product.ProductDtos.ProductRequest;
import com.luifa.store.product.ProductDtos.ProductResponse;
import com.luifa.store.product.ProductDtos.ReorderRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * ABM (alta, baja, modificación) de productos para el panel admin.
 * No necesita chequear permisos acá: SecurityConfig ya exige rol ADMIN para todo lo que empieza con /api/admin/.
 */
@RestController
@RequestMapping("/api/admin/products")
@RequiredArgsConstructor
public class AdminProductController {

    private final ProductService productService;

    /** GET /api/admin/products — todos los productos, incluidos los desactivados. */
    @GetMapping
    public List<ProductResponse> list() {
        return productService.adminList();
    }

    /** POST /api/admin/products — crear un producto. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)   // 201
    public ProductResponse create(@Valid @RequestBody ProductRequest request) {
        return productService.create(request);
    }

    /** PUT /api/admin/products/{id} — editar. @PathVariable toma el {id} de la URL. */
    @PutMapping("/{id}")
    public ProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        return productService.update(id, request);
    }

    /** PATCH /api/admin/products/{id}/active — activar o desactivar sin borrar. */
    @PatchMapping("/{id}/active")
    public ProductResponse setActive(@PathVariable Long id, @Valid @RequestBody ActiveRequest request) {
        return productService.setActive(id, request.active());
    }

    /** DELETE /api/admin/products/{id} — "eliminar" (en realidad lo desactiva). */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)   // 204 sin cuerpo
    public void delete(@PathVariable Long id) {
        productService.setActive(id, false);
    }

    /** PUT /api/admin/products/order — guarda el orden elegido arrastrando filas. */
    @PutMapping("/order")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reorder(@Valid @RequestBody ReorderRequest request) {
        productService.reorder(request.ids());
    }

    /** POST /api/admin/products/bulk — importar muchos productos de una vez (CSV o lista pegada). */
    @PostMapping("/bulk")
    @ResponseStatus(HttpStatus.CREATED)
    public List<ProductResponse> bulkImport(@Valid @RequestBody BulkImportRequest request) {
        return productService.bulkCreate(request.products());
    }
}

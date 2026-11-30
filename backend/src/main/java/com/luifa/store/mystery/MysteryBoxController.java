package com.luifa.store.mystery;

import com.luifa.store.common.NotFoundException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Mystery Boxes: lectura pública (la tienda las muestra) y alta/baja desde el panel.
 * Es un módulo chico, así que el controlador habla directo con el repositorio, sin una capa de servicio.
 * Las rutas /api/admin/** solo las puede usar un ADMIN (lo exige SecurityConfig).
 */
@RestController
@RequiredArgsConstructor
public class MysteryBoxController {

    private final MysteryBoxRepository repository;

    /** Datos del formulario "Mystery Box" del panel. */
    public record MysteryBoxRequest(
            @NotBlank(message = "El nombre es obligatorio") @Size(max = 100) String name,
            @NotNull(message = "El precio es obligatorio") @Positive @Max(100_000_000) Long price,
            @NotNull(message = "La cantidad es obligatoria") @Min(1) @Max(100) Integer qty,
            @Size(max = 40) String badge,
            Boolean featured) {
    }

    /** Nuevo orden de las cajas (ids en la secuencia en que deben aparecer). */
    public record ReorderRequest(@NotEmpty List<Long> ids) {
    }

    /** Lo que se devuelve al frontend. */
    public record MysteryBoxResponse(Long id, String name, long price, int qty, String badge, boolean featured) {
        static MysteryBoxResponse from(MysteryBox m) {
            return new MysteryBoxResponse(m.getId(), m.getName(), m.getPrice(), m.getQty(),
                    m.getBadge(), m.isFeatured());
        }
    }

    /** GET /api/mystery-boxes (público). */
    @GetMapping("/api/mystery-boxes")
    @Transactional(readOnly = true)
    public List<MysteryBoxResponse> list() {
        return repository.findAllByOrderBySortOrderAscIdAsc().stream().map(MysteryBoxResponse::from).toList();
    }

    /** POST /api/admin/mystery-boxes — crea una caja al final de la lista. */
    @PostMapping("/api/admin/mystery-boxes")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public MysteryBoxResponse create(@Valid @RequestBody MysteryBoxRequest req) {
        MysteryBox box = new MysteryBox();
        apply(box, req);
        box.setSortOrder(repository.maxSortOrder() + 1);
        return MysteryBoxResponse.from(repository.save(box));
    }

    /** PUT /api/admin/mystery-boxes/{id} — edita una caja existente. */
    @PutMapping("/api/admin/mystery-boxes/{id}")
    @Transactional
    public MysteryBoxResponse update(@PathVariable Long id, @Valid @RequestBody MysteryBoxRequest req) {
        MysteryBox box = repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Mystery Box no encontrada"));
        apply(box, req);
        return MysteryBoxResponse.from(box);
    }

    /** PUT /api/admin/mystery-boxes/order — guarda el orden elegido en el panel. */
    @PutMapping("/api/admin/mystery-boxes/order")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void reorder(@Valid @RequestBody ReorderRequest req) {
        Map<Long, MysteryBox> byId = repository.findAllById(req.ids()).stream()
                .collect(Collectors.toMap(MysteryBox::getId, Function.identity()));
        int position = 1;
        for (Long id : req.ids()) {
            MysteryBox box = byId.get(id);
            if (box != null) {
                box.setSortOrder(position++);
            }
        }
    }

    /** DELETE /api/admin/mystery-boxes/{id}. Los pedidos viejos conservan su nombre y precio. */
    @DeleteMapping("/api/admin/mystery-boxes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void delete(@PathVariable Long id) {
        MysteryBox box = repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Mystery Box no encontrada"));
        repository.delete(box);
    }

    /** Copia el formulario a la entidad y se asegura de que haya una sola caja destacada. */
    private void apply(MysteryBox box, MysteryBoxRequest req) {
        box.setName(req.name().trim());
        box.setPrice(req.price());
        box.setQty(req.qty());
        box.setBadge(req.badge() == null || req.badge().isBlank()
                ? "" : req.badge().trim().toUpperCase(Locale.ROOT));
        boolean featured = Boolean.TRUE.equals(req.featured());
        box.setFeatured(featured);
        if (featured) {
            // Solo puede haber una "Más elegido": se apaga la que estaba antes.
            repository.findAll().stream()
                    .filter(other -> !other.getId().equals(box.getId()) && other.isFeatured())
                    .forEach(other -> other.setFeatured(false));
        }
    }
}

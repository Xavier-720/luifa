package com.luifa.store.mystery;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

/** Acceso a la tabla "mystery_boxes". */
public interface MysteryBoxRepository extends JpaRepository<MysteryBox, Long> {

    /** Todas las cajas en el orden definido desde el panel. */
    List<MysteryBox> findAllByOrderBySortOrderAscIdAsc();

    /** Mayor posición usada hasta ahora (para agregar una caja nueva al final). */
    @Query("select coalesce(max(m.sortOrder), 0) from MysteryBox m")
    int maxSortOrder();
}

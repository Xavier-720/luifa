package com.luifa.store.order;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

/** Acceso a la tabla "orders". */
public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {

    /** Los pedidos más nuevos primero; el Pageable limita cuántos se traen (ej. los últimos 200). */
    List<CustomerOrder> findAllByOrderByCreatedAtDesc(Pageable pageable);

    /** Cantidad de pedidos en un estado dado (para "pedidos nuevos" del dashboard). */
    long countByStatus(OrderStatus status);

    /** Suma de los totales desde una fecha, sin contar los pedidos con el estado indicado (los cancelados). */
    @Query("select coalesce(sum(o.total), 0L) from CustomerOrder o where o.createdAt >= :from and o.status <> :status")
    long sumTotalSince(@Param("from") Instant from, @Param("status") OrderStatus status);

    /** Pide el siguiente número de la secuencia de la base (10001, 10002...) para armar el código LUI-xxxxx. */
    @Query(value = "select nextval('luifa.order_code_seq')", nativeQuery = true)
    long nextCodeNumber();
}

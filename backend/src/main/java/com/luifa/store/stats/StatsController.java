package com.luifa.store.stats;

import com.luifa.store.mystery.MysteryBoxRepository;
import com.luifa.store.order.OrderRepository;
import com.luifa.store.order.OrderStatus;
import com.luifa.store.product.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneId;

/** Números del Dashboard del panel admin: GET /api/admin/stats (solo ADMIN). */
@RestController
@RequestMapping("/api/admin/stats")
@RequiredArgsConstructor
public class StatsController {

    /** El "mes en curso" se cuenta con la hora de Argentina, no con la del servidor (que suele estar en UTC). */
    private static final ZoneId STORE_ZONE = ZoneId.of("America/Argentina/Buenos_Aires");

    private final OrderRepository orders;
    private final ProductRepository products;
    private final MysteryBoxRepository mysteryBoxes;

    public record StatsResponse(long products, long mysteryBoxes, long newProducts,
                                long orders, long newOrders, long monthSales) {
    }

    /** Resumen del dashboard. Las ventas del mes no cuentan los pedidos cancelados. */
    @GetMapping
    @Transactional(readOnly = true)
    public StatsResponse stats() {
        // Primer instante del mes actual (día 1, 00:00 hora Argentina), convertido a un instante universal.
        Instant monthStart = YearMonth.now(STORE_ZONE).atDay(1).atStartOfDay(STORE_ZONE).toInstant();
        long newProducts = products.countByActiveTrueAndCreatedAtAfter(monthStart);
        return new StatsResponse(
                products.countByActiveTrue(),
                mysteryBoxes.count(),
                newProducts,
                orders.count(),
                orders.countByStatus(OrderStatus.NUEVO),
                orders.sumTotalSince(monthStart, OrderStatus.CANCELADO));
    }
}

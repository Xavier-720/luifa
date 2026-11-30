package com.luifa.store.order;

import com.luifa.store.order.OrderDtos.OrderResponse;
import com.luifa.store.order.OrderDtos.UpdateOrderStatusRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Gestión de pedidos desde el panel admin (SecurityConfig exige rol ADMIN para /api/admin/**). */
@RestController
@RequestMapping("/api/admin/orders")
@RequiredArgsConstructor
public class AdminOrderController {

    private final OrderService orderService;

    /** GET /api/admin/orders — últimos pedidos. */
    @GetMapping
    public List<OrderResponse> list() {
        return orderService.listRecent();
    }

    /** PATCH /api/admin/orders/{id}/status — cambia el estado (PATCH = modificar solo una parte). */
    @PatchMapping("/{id}/status")
    public OrderResponse updateStatus(@PathVariable Long id, @Valid @RequestBody UpdateOrderStatusRequest request) {
        return orderService.updateStatus(id, request.status());
    }
}

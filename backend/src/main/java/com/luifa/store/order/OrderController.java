package com.luifa.store.order;

import com.luifa.store.order.OrderDtos.CreateOrderRequest;
import com.luifa.store.order.OrderDtos.OrderResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Endpoint público para que un cliente registre su pedido: POST /api/orders. */
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    /** El cliente arma el pedido en la web y lo registra acá antes de enviarlo por WhatsApp. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)   // 201 Created
    public OrderResponse create(@Valid @RequestBody CreateOrderRequest request) {
        return orderService.create(request);
    }
}

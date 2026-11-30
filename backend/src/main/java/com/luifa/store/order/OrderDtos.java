package com.luifa.store.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.time.Instant;
import java.util.List;

/** DTOs de pedidos: el formato JSON de lo que envía la tienda al hacer un pedido y de lo que devuelve la API. */
public final class OrderDtos {

    private OrderDtos() {
    }

    /**
     * Un renglón del pedido que envía el cliente: o un producto (productId + size) o una Mystery Box
     * (mysteryBoxId + note con sus preferencias). Nunca ambos a la vez; el servicio lo verifica.
     */
    public record OrderItemRequest(
            Long productId,
            Long mysteryBoxId,
            @Size(max = 20) String size,
            @Min(value = 1, message = "La cantidad mínima es 1") @Max(value = 99, message = "La cantidad máxima es 99")
            int quantity,
            @Size(max = 500) String note) {
    }

    /**
     * El pedido completo que envía el carrito. IMPORTANTE: no incluye precios ni total. El servidor los calcula con
     * los datos de la base, así nadie puede comprar a un precio inventado manipulando la petición.
     */
    public record CreateOrderRequest(
            @NotBlank(message = "El nombre es obligatorio") @Size(max = 100) String customerName,
            @Size(max = 60) String delivery,
            @Size(max = 100) String city,
            @Size(max = 500) String notes,
            @NotEmpty(message = "El carrito está vacío") @Size(max = 50)
            List<@Valid OrderItemRequest> items) {
    }

    /** Cambio de estado desde el panel admin (NUEVO / CONFIRMADO / CANCELADO). */
    public record UpdateOrderStatusRequest(@NotNull(message = "El estado es obligatorio") OrderStatus status) {
    }

    /** Un renglón tal como quedó registrado (con el precio unitario real). */
    public record OrderItemResponse(Long productId, Long mysteryBoxId, String name, String size,
                                    long unitPrice, int quantity, String note) {
    }

    /** El pedido registrado, que se devuelve al cliente (con su código) y se lista en el panel. */
    public record OrderResponse(
            Long id,
            String code,
            Instant createdAt,
            OrderStatus status,
            String customerName,
            String delivery,
            String city,
            String notes,
            long total,
            List<OrderItemResponse> items) {

        /** Convierte la entidad en la respuesta JSON. */
        public static OrderResponse from(CustomerOrder o) {
            List<OrderItemResponse> items = o.getItems().stream()
                    .map(i -> new OrderItemResponse(i.getProductId(), i.getMysteryBoxId(), i.getItemName(),
                            i.getSize(), i.getUnitPrice(), i.getQuantity(), i.getNote()))
                    .toList();
            return new OrderResponse(o.getId(), o.getCode(), o.getCreatedAt(), o.getStatus(),
                    o.getCustomerName(), o.getDelivery(), o.getCity(), o.getNotes(), o.getTotal(), items);
        }
    }
}

package com.luifa.store.order;

import com.luifa.store.common.BusinessException;
import com.luifa.store.common.NotFoundException;
import com.luifa.store.mystery.MysteryBox;
import com.luifa.store.mystery.MysteryBoxRepository;
import com.luifa.store.order.OrderDtos.CreateOrderRequest;
import com.luifa.store.order.OrderDtos.OrderItemRequest;
import com.luifa.store.order.OrderDtos.OrderResponse;
import com.luifa.store.product.Product;
import com.luifa.store.product.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * El corazón de la tienda: crear pedidos de forma segura y manejar su estado.
 * (Ver AuthService para la explicación de @Service, @RequiredArgsConstructor y @Transactional.)
 */
@Service
@RequiredArgsConstructor
public class OrderService {

    private static final int MAX_QUANTITY_PER_LINE = 99;

    private final OrderRepository orders;
    private final ProductRepository products;
    private final MysteryBoxRepository mysteryBoxes;

    /** Clave para agrupar renglones repetidos: el mismo producto en el mismo talle. */
    private record LineKey(Long productId, String size) {
    }

    /**
     * Crea el pedido. Los precios y el total se calculan acá con los datos de la base:
     * lo que mande el navegador sobre precios se ignora.
     *
     * Como el método es @Transactional, si CUALQUIER paso lanza una excepción (por ejemplo "talle agotado"),
     * se deshace todo: no queda un pedido a medias.
     */
    @Transactional
    public OrderResponse create(CreateOrderRequest req) {
        // 1) Separa productos y Mystery Boxes. Los renglones repetidos de producto (mismo producto
        //    y talle) se suman en uno solo.
        Map<LineKey, Integer> productLines = new LinkedHashMap<>();
        List<OrderItemRequest> boxLines = new ArrayList<>();
        for (OrderItemRequest item : req.items()) {
            boolean isProduct = item.productId() != null;
            boolean isBox = item.mysteryBoxId() != null;
            if (isProduct == isBox) {   // ambos o ninguno: renglón inválido
                throw new BusinessException(HttpStatus.BAD_REQUEST, "Cada renglón debe ser un producto o una Mystery Box");
            }
            if (isProduct) {
                if (isBlank(item.size())) {
                    throw new BusinessException(HttpStatus.BAD_REQUEST, "Elegí el talle de cada producto");
                }
                productLines.merge(new LineKey(item.productId(), item.size().trim()), item.quantity(), Integer::sum);
            } else {
                boxLines.add(item);
            }
        }

        // 2) Busca en la base los productos y cajas pedidos.
        Set<Long> productIds = productLines.keySet().stream().map(LineKey::productId).collect(Collectors.toSet());
        Map<Long, Product> productById = productIds.isEmpty() ? Map.of()
                : products.findAllById(productIds).stream()
                        .collect(Collectors.toMap(Product::getId, Function.identity()));

        Set<Long> boxIds = boxLines.stream().map(OrderItemRequest::mysteryBoxId).collect(Collectors.toSet());
        Map<Long, MysteryBox> boxById = boxIds.isEmpty() ? Map.of()
                : mysteryBoxes.findAllById(boxIds).stream()
                        .collect(Collectors.toMap(MysteryBox::getId, Function.identity()));

        CustomerOrder order = new CustomerOrder();
        long total = 0;

        // 3) Valida cada producto y arma sus renglones con el PRECIO DE LA BASE.
        for (Map.Entry<LineKey, Integer> entry : productLines.entrySet()) {
            Product product = productById.get(entry.getKey().productId());
            String size = entry.getKey().size();
            int quantity = entry.getValue();

            if (product == null || !product.isActive() || !product.isAvailable()) {
                throw new BusinessException(HttpStatus.CONFLICT,
                        "Uno de los productos de tu carrito ya no está disponible. Actualizá el pedido e intentá de nuevo.");
            }
            if (!product.getSizes().contains(size)) {
                throw new BusinessException(HttpStatus.BAD_REQUEST,
                        "El talle " + size + " no está disponible para " + product.getName());
            }
            if (quantity > MAX_QUANTITY_PER_LINE) {
                throw new BusinessException(HttpStatus.BAD_REQUEST,
                        "La cantidad máxima por producto y talle es " + MAX_QUANTITY_PER_LINE);
            }

            total += product.getPrice() * quantity;

            OrderItem item = new OrderItem();
            item.setProductId(product.getId());
            item.setItemName(product.getName());       // nombre y precio quedan guardados "como se vendieron"
            item.setSize(size);
            item.setUnitPrice(product.getPrice());
            item.setQuantity(quantity);
            order.addItem(item);
        }

        // 4) Lo mismo para las Mystery Boxes (con sus preferencias en "note").
        for (OrderItemRequest line : boxLines) {
            MysteryBox box = boxById.get(line.mysteryBoxId());
            if (box == null) {
                throw new BusinessException(HttpStatus.CONFLICT,
                        "Una de las Mystery Box de tu carrito ya no está disponible. Actualizá el pedido.");
            }
            total += box.getPrice() * line.quantity();

            OrderItem item = new OrderItem();
            item.setMysteryBoxId(box.getId());
            item.setItemName(box.getName());
            item.setSize("—");
            item.setUnitPrice(box.getPrice());
            item.setQuantity(line.quantity());
            item.setNote(blankToNull(line.note()));
            order.addItem(item);
        }

        // 5) Completa los datos del pedido y lo guarda.
        order.setCode("LUI-" + orders.nextCodeNumber());
        order.setCustomerName(req.customerName().trim());
        order.setDelivery(isBlank(req.delivery()) ? "A coordinar" : req.delivery().trim());
        order.setCity(blankToNull(req.city()));
        order.setNotes(blankToNull(req.notes()));
        order.setTotal(total);
        order.setStatus(OrderStatus.NUEVO);

        return OrderResponse.from(orders.save(order));
    }

    /** Los últimos 200 pedidos, del más nuevo al más viejo (para el panel admin). */
    @Transactional(readOnly = true)
    public List<OrderResponse> listRecent() {
        return orders.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 200)).stream()
                .map(OrderResponse::from)
                .toList();
    }

    /** Cambia el estado de un pedido desde el panel (NUEVO / CONFIRMADO / CANCELADO). */
    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatus newStatus) {
        CustomerOrder order = orders.findById(id).orElseThrow(() -> new NotFoundException("Pedido no encontrado"));
        if (order.getStatus() != newStatus) {
            order.setStatus(newStatus);
            order.setUpdatedAt(Instant.now());
        }
        return OrderResponse.from(order);
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    /** Convierte "" o solo espacios en null (para no guardar textos vacíos en la base). */
    private static String blankToNull(String s) {
        return isBlank(s) ? null : s.trim();
    }
}

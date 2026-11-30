package com.luifa.store.order;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.BatchSize;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Un pedido completo: datos del cliente, entrega, total y sus renglones. Tabla "orders".
 * Se llama CustomerOrder (y no Order) porque "order" es una palabra reservada en SQL.
 */
@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
public class CustomerOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Número visible para el cliente, ej. LUI-10001. */
    @Column(nullable = false, unique = true, length = 20)
    private String code;

    // --- Datos de contacto del cliente (la tienda no tiene cuentas de cliente) ---
    @Column(name = "customer_name", nullable = false)
    private String customerName;

    /** Cómo quiere recibir el pedido: "Retiro en Charata", "Envío a domicilio"... (texto libre). */
    @Column(nullable = false, length = 60)
    private String delivery;

    /** Localidad del cliente (opcional). */
    @Column(length = 100)
    private String city;

    /** Comentario libre del cliente ("es para regalo", horario preferido...). */
    @Column(length = 500)
    private String notes;

    /** Total en pesos, calculado SIEMPRE por el servidor (nunca confiamos en el precio que manda el navegador). */
    @Column(nullable = false)
    private long total;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus status = OrderStatus.NUEVO;

    /**
     * Renglones del pedido. mappedBy="order": la relación la maneja el campo "order" de OrderItem.
     * cascade=ALL: al guardar el pedido se guardan también sus renglones.
     * orphanRemoval: un renglón sacado de la lista se borra de la base.
     * @BatchSize: al listar muchos pedidos, los renglones se cargan de a 50 en pocas consultas (evita
     * hacer una consulta por pedido, el clásico problema "N+1").
     */
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @BatchSize(size = 50)
    private List<OrderItem> items = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    /** Agrega un renglón y lo vincula con este pedido (los dos lados de la relación). */
    public void addItem(OrderItem item) {
        item.setOrder(this);
        items.add(item);
    }
}

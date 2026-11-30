package com.luifa.store.order;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Un renglón de un pedido: "2 × Casaca Retro, talle M". Tabla "order_items". */
@Entity
@Table(name = "order_items")
@Getter
@Setter
@NoArgsConstructor
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Pedido al que pertenece (muchos renglones -> un pedido). LAZY: no se carga hasta que se necesite. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private CustomerOrder order;

    /** Producto del catálogo (null si es una Mystery Box o si el producto se eliminó). */
    @Column(name = "product_id")
    private Long productId;

    /** Mystery Box (null si es un producto del catálogo). */
    @Column(name = "mystery_box_id")
    private Long mysteryBoxId;

    /** Nombre y precio quedan guardados tal como se vendieron, aunque después cambien en el catálogo. */
    @Column(name = "item_name", nullable = false)
    private String itemName;

    /** Talle elegido; "—" para las Mystery Box, que no tienen talle. */
    @Column(nullable = false, length = 20)
    private String size = "—";

    @Column(name = "unit_price", nullable = false)
    private long unitPrice;

    @Column(nullable = false)
    private int quantity;

    /** Preferencias de la Mystery Box (equipos prohibidos, liga, vibra). */
    private String note;
}

package com.luifa.store.config;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.luifa.store.mystery.MysteryBox;
import com.luifa.store.mystery.MysteryBoxRepository;
import com.luifa.store.product.Product;
import com.luifa.store.product.ProductRepository;
import com.luifa.store.product.ProductType;
import com.luifa.store.user.Role;
import com.luifa.store.user.User;
import com.luifa.store.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Se ejecuta una vez cada vez que arranca el servidor y prepara los datos iniciales:
 *
 *   1. Crea el primer administrador a partir de ADMIN_EMAIL y ADMIN_PASSWORD (solo si no hay ninguno).
 *   2. Si SEED_DEMO_DATA=true y las tablas están vacías, carga el catálogo real que está en
 *      resources/seed/catalog.json (productos y Mystery Boxes).
 *
 * El catálogo vive en un JSON (y no en código Java) para que sea fácil de reemplazar: se puede
 * exportar desde el panel o actualizar el archivo y volver a arrancar con la base vacía.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    /** Archivo con el catálogo inicial dentro de src/main/resources. */
    private static final String CATALOG_SEED = "seed/catalog.json";

    /** Orden en el que se muestran los talles en la tienda. */
    private static final List<String> SIZE_ORDER = List.of("S", "M", "L", "XL", "XXL", "3XL", "4XL");

    private final AppProperties props;
    private final UserRepository users;
    private final ProductRepository products;
    private final MysteryBoxRepository mysteryBoxes;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        createAdminIfMissing();
        if (!props.seedDemoData()) {
            return;
        }

        CatalogSeed seed = readCatalogSeed();
        if (seed == null) {
            return;
        }
        if (products.count() == 0) {
            seedProducts(seed.productos());
        }
        if (mysteryBoxes.count() == 0) {
            seedMysteryBoxes(seed.mystery());
        }
    }

    /** Crea el admin inicial. Si ya existe uno, no toca nada (así reiniciar el servidor es seguro). */
    private void createAdminIfMissing() {
        if (users.existsByRole(Role.ADMIN)) {
            return;
        }
        String email = props.admin().email();
        String password = props.admin().password();
        if (email == null || email.isBlank() || password == null || password.length() < 8) {
            log.warn("No hay ningún administrador. Definí ADMIN_EMAIL y ADMIN_PASSWORD (mínimo 8 caracteres) para crearlo.");
            return;
        }
        User admin = new User();
        admin.setEmail(email.trim().toLowerCase(Locale.ROOT));
        admin.setPasswordHash(passwordEncoder.encode(password));   // se guarda el hash, nunca la contraseña
        admin.setName("Luifa");
        admin.setRole(Role.ADMIN);
        users.save(admin);
        log.info("Administrador creado: {}", admin.getEmail());
    }

    /** Lee el JSON del catálogo. Si el archivo falta o está mal formado, avisa y no siembra nada. */
    private CatalogSeed readCatalogSeed() {
        ClassPathResource resource = new ClassPathResource(CATALOG_SEED);
        if (!resource.exists()) {
            log.warn("No se encontró {}: no se cargó el catálogo inicial.", CATALOG_SEED);
            return null;
        }
        try (InputStream input = resource.getInputStream()) {
            return objectMapper.readValue(input, CatalogSeed.class);
        } catch (IOException error) {
            log.warn("No se pudo leer {}: no se cargó el catálogo inicial.", CATALOG_SEED, error);
            return null;
        }
    }

    /** Copia los productos del JSON a la base, respetando el orden en que vienen. */
    private void seedProducts(List<SeedProduct> seedProducts) {
        if (seedProducts == null || seedProducts.isEmpty()) {
            return;
        }

        List<Product> list = new ArrayList<>();
        int order = 1;
        for (SeedProduct seed : seedProducts) {
            List<String> sizes = sortSizes(cleanSizes(seed.talles()));
            Product product = new Product();
            product.setCode(trimToEmpty(seed.codigo()));
            product.setName(trimToEmpty(seed.nombre()));
            product.setType(ProductType.normalize(seed.tipo()));
            product.setShirt(trimToEmpty(seed.prenda()));
            product.setNumberName(trimToEmpty(seed.dorsal()));
            product.setVersion(trimToEmpty(seed.version()));
            product.setDescription(trimToEmpty(seed.descripcion()));
            product.setPrice(seed.precio());
            // Un precio de lista menor o igual al actual no representa un descuento real.
            product.setListPrice(seed.precioLista() != null && seed.precioLista() > seed.precio()
                    ? seed.precioLista() : null);
            product.setImages(clean(seed.imagenes()));
            product.setSizes(sizes);
            product.setLastUnits(cleanSizes(seed.ultimasUnidades()).stream().filter(sizes::contains).toList());
            // Sin talles cargados la camiseta se considera agotada, igual que en la tienda.
            product.setSoldOut(seed.agotado() || sizes.isEmpty());
            product.setFeatured(false);
            product.setActive(true);
            product.setSortOrder(order++);
            list.add(product);
        }

        products.saveAll(list);
        log.info("Se cargaron {} productos del catálogo inicial", list.size());
    }

    /** Copia los packs de Mystery Box del JSON. El pack marcado como "destacado" lleva la etiqueta. */
    private void seedMysteryBoxes(SeedMystery mystery) {
        if (mystery == null || !mystery.activo() || mystery.packs() == null || mystery.packs().isEmpty()) {
            return;
        }

        List<MysteryBox> list = new ArrayList<>();
        int order = 1;
        for (SeedPack pack : mystery.packs()) {
            boolean featured = pack.id() != null && pack.id().equals(mystery.destacado());
            MysteryBox box = new MysteryBox();
            box.setName(trimToEmpty(pack.nombre()));
            box.setPrice(pack.precio());
            box.setQty(Math.max(1, pack.cantidad()));
            box.setFeatured(featured);
            box.setBadge(featured ? "MÁS ELEGIDO" : "");
            box.setSortOrder(order++);
            list.add(box);
        }

        mysteryBoxes.saveAll(list);
        log.info("Se cargaron {} Mystery Boxes del catálogo inicial", list.size());
    }

    /** Ordena los talles de S a 4XL y descarta los que no existen en la tienda. */
    private static List<String> sortSizes(List<String> sizes) {
        List<String> sorted = new ArrayList<>(sizes);
        sorted.sort((a, b) -> Integer.compare(SIZE_ORDER.indexOf(a), SIZE_ORDER.indexOf(b)));
        return sorted;
    }

    /** Quita vacíos, espacios y repetidos de una lista de textos. */
    private static List<String> clean(List<String> values) {
        if (values == null) {
            return new ArrayList<>();
        }
        return new ArrayList<>(values.stream()
                .filter(value -> value != null && !value.isBlank())
                .map(String::trim)
                .distinct()
                .toList());
    }

    /** Igual que clean(), pero solo conserva talles que existen en la tienda. */
    private static List<String> cleanSizes(List<String> values) {
        return clean(values).stream().filter(SIZE_ORDER::contains).toList();
    }

    private static String trimToEmpty(String value) {
        return value == null ? "" : value.trim();
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Forma del JSON de seed/catalog.json. Los records se deserializan solos
    // con Jackson; @JsonIgnoreProperties permite que el archivo tenga campos
    // extra (por ejemplo "actualizado" o "cantidad") sin romper la lectura.
    // ─────────────────────────────────────────────────────────────────────────

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record CatalogSeed(List<SeedProduct> productos, SeedMystery mystery) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record SeedProduct(
            String codigo,
            String nombre,
            String tipo,
            String prenda,
            String dorsal,
            String version,
            String descripcion,
            long precio,
            Long precioLista,
            List<String> talles,
            List<String> ultimasUnidades,
            boolean agotado,
            List<String> imagenes) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record SeedMystery(boolean activo, List<SeedPack> packs, String destacado) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record SeedPack(String id, String nombre, int cantidad, long precio) {
    }
}

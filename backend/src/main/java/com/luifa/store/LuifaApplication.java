package com.luifa.store;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/**
 * Punto de entrada del backend. Al ejecutar main(), Spring Boot:
 *   1. escanea este paquete (com.luifa.store) y todos sus subpaquetes buscando clases anotadas
 *      (@RestController, @Service, @Component, @Configuration, @Entity...) y las registra;
 *   2. se conecta a la base de datos y corre las migraciones SQL (Flyway);
 *   3. levanta el servidor web (Tomcat) en el puerto configurado.
 */
@SpringBootApplication        // = @Configuration + @EnableAutoConfiguration + @ComponentScan
@ConfigurationPropertiesScan  // permite que AppProperties se llene con los valores de application.yml
public class LuifaApplication {

    public static void main(String[] args) {
        SpringApplication.run(LuifaApplication.class, args);
    }
}

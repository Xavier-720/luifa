package com.luifa.store.content;

import org.springframework.data.jpa.repository.JpaRepository;

/** Acceso a la tabla "site_content" (una sola fila con id = 1). */
public interface SiteContentRepository extends JpaRepository<SiteContent, Long> {
}

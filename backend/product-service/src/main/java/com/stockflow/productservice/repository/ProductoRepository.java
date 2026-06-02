package com.stockflow.productservice.repository;

import com.stockflow.productservice.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, Long> {

    List<Producto> findByActivoTrue();

    Optional<Producto> findByCodigoSku(String codigoSku);

    List<Producto> findByCategoriaIdAndActivoTrue(Long categoriaId);

    boolean existsByCodigoSku(String codigoSku);
}

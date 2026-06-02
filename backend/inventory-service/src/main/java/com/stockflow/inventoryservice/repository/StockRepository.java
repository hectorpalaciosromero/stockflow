package com.stockflow.inventoryservice.repository;

import com.stockflow.inventoryservice.model.Stock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StockRepository extends JpaRepository<Stock, Long> {

    Optional<Stock> findByProductoId(Long productoId);

    boolean existsByProductoId(Long productoId);

    @Query("SELECT s FROM Stock s WHERE s.cantidadDisponible <= s.stockMinimo")
    List<Stock> findStockBajo();
}

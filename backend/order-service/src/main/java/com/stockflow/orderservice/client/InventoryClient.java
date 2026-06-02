package com.stockflow.orderservice.client;

import com.stockflow.orderservice.dto.StockRequest;
import com.stockflow.orderservice.dto.StockResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "inventory-service")
public interface InventoryClient {

    @GetMapping("/api/inventario/producto/{productoId}")
    StockResponse getStock(@PathVariable("productoId") Long productoId);

    @PutMapping("/api/inventario/salida")
    StockResponse descontarStock(@RequestBody StockRequest request);

    @PutMapping("/api/inventario/entrada")
    StockResponse devolverStock(@RequestBody StockRequest request);
}

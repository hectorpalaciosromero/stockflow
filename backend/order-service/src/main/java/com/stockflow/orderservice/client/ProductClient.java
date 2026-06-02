package com.stockflow.orderservice.client;

import com.stockflow.orderservice.dto.ProductoResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "product-service")
public interface ProductClient {

    @GetMapping("/api/productos/{id}")
    ProductoResponse getProducto(@PathVariable("id") Long id);
}

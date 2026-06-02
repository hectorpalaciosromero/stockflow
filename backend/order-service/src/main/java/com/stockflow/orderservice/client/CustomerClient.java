package com.stockflow.orderservice.client;

import com.stockflow.orderservice.dto.ClienteResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "customer-service")
public interface CustomerClient {

    @GetMapping("/api/clientes/{id}")
    ClienteResponse getCliente(@PathVariable("id") Long id);
}

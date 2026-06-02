package com.stockflow.orderservice.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockRequest {
    private Long productoId;
    private Integer cantidad;
    private String motivo;
}

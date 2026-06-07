package com.stockflow.inventoryservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MovimientoStockResponse {
    private Long id;
    private Long productoId;
    private String tipoMovimiento;
    private Integer cantidad;
    private String motivo;
    private LocalDateTime fecha;
}

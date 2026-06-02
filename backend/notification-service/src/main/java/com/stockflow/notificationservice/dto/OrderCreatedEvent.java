package com.stockflow.notificationservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderCreatedEvent {
    private String numeroPedido;
    private Long clienteId;
    private String clienteNombre;
    private BigDecimal total;
    private LocalDateTime fechaPedido;
    private List<DetalleEvent> detalles;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DetalleEvent {
        private Long productoId;
        private String nombreProducto;
        private Integer cantidad;
        private BigDecimal subtotal;
    }
}

package com.stockflow.orderservice.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PedidoResponse {
    private Long id;
    private String numeroPedido;
    private Long clienteId;
    private String clienteNombre;
    private String estado;
    private LocalDateTime fechaPedido;
    private BigDecimal total;
    private String observaciones;
    private List<DetallePedidoResponse> detalles;
}

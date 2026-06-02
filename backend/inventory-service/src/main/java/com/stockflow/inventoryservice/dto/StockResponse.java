package com.stockflow.inventoryservice.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockResponse {

    private Long id;
    private Long productoId;
    private Integer cantidadDisponible;
    private Integer cantidadReservada;
    private Integer stockMinimo;
    private String ubicacionAlmacen;
    private Boolean stockBajo;
}

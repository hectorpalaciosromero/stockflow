package com.stockflow.inventoryservice.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockInicializarRequest {

    @NotNull(message = "El producto ID es obligatorio")
    private Long productoId;

    @NotNull(message = "La cantidad inicial es obligatoria")
    @Min(value = 0, message = "La cantidad inicial no puede ser negativa")
    private Integer cantidadInicial;

    private Integer stockMinimo = 10;

    private String ubicacionAlmacen;
}

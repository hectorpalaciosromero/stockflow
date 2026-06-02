package com.stockflow.orderservice.dto;

import com.stockflow.orderservice.model.enums.EstadoPedido;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CambioEstadoRequest {

    @NotNull(message = "El nuevo estado es obligatorio")
    private EstadoPedido nuevoEstado;
}

package com.stockflow.customerservice.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClienteRequest {

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    @NotBlank(message = "El apellido es obligatorio")
    private String apellido;

    @Email(message = "El email debe tener un formato válido")
    private String email;

    private String telefono;

    private String direccion;

    @NotBlank(message = "El RUC/DNI es obligatorio")
    private String rucDni;
}

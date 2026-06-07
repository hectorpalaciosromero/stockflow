package com.stockflow.userservice.service;

import com.stockflow.userservice.dto.ClienteRequest;
import com.stockflow.userservice.dto.ClienteResponse;
import com.stockflow.userservice.exception.ResourceNotFoundException;
import com.stockflow.userservice.model.Cliente;
import com.stockflow.userservice.repository.ClienteRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ClienteServiceTest {

    @Mock
    private ClienteRepository clienteRepository;

    @InjectMocks
    private ClienteService clienteService;

    @Test
    @DisplayName("crear() - cliente nuevo se guarda con activo=true")
    void crearCliente() {
        ClienteRequest request = ClienteRequest.builder()
                .nombre("Juan").apellido("Pérez").email("juan@test.com")
                .telefono("999888777").direccion("Av. Lima 123").rucDni("12345678").build();

        Cliente guardado = Cliente.builder()
                .id(1L).nombre("Juan").apellido("Pérez").email("juan@test.com")
                .telefono("999888777").direccion("Av. Lima 123").rucDni("12345678").activo(true).build();

        when(clienteRepository.existsByRucDni("12345678")).thenReturn(false);
        when(clienteRepository.existsByEmail("juan@test.com")).thenReturn(false);
        when(clienteRepository.save(any(Cliente.class))).thenReturn(guardado);

        ClienteResponse response = clienteService.crear(request);

        assertEquals("Juan", response.getNombre());
        assertEquals("12345678", response.getRucDni());
        assertTrue(response.getActivo());

        verify(clienteRepository).save(any(Cliente.class));
    }

    @Test
    @DisplayName("crear() - RUC/DNI duplicado lanza IllegalArgumentException")
    void crearClienteDniDuplicado() {
        ClienteRequest request = ClienteRequest.builder()
                .nombre("Juan").apellido("Pérez").rucDni("12345678").build();

        when(clienteRepository.existsByRucDni("12345678")).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> clienteService.crear(request));
        verify(clienteRepository, never()).save(any());
    }

    @Test
    @DisplayName("eliminar() - soft delete cambia activo a false")
    void eliminarClienteSoftDelete() {
        Cliente cliente = Cliente.builder()
                .id(1L).nombre("Juan").apellido("Pérez").rucDni("12345678").activo(true).build();

        when(clienteRepository.findById(1L)).thenReturn(Optional.of(cliente));
        when(clienteRepository.save(any(Cliente.class))).thenReturn(cliente);

        clienteService.eliminar(1L);

        assertFalse(cliente.getActivo());
        verify(clienteRepository).save(cliente);
    }

    @Test
    @DisplayName("obtenerPorId() - cliente no encontrado lanza ResourceNotFoundException")
    void obtenerPorIdNoEncontrado() {
        when(clienteRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> clienteService.obtenerPorId(99L));
    }

    @Test
    @DisplayName("listarActivos() - retorna lista mapeada a DTOs")
    void listarActivos() {
        Cliente c1 = Cliente.builder().id(1L).nombre("A").apellido("B").rucDni("111").activo(true).build();
        Cliente c2 = Cliente.builder().id(2L).nombre("C").apellido("D").rucDni("222").activo(true).build();

        when(clienteRepository.findByActivoTrue()).thenReturn(List.of(c1, c2));

        List<ClienteResponse> result = clienteService.listarActivos();

        assertEquals(2, result.size());
        assertEquals("A", result.get(0).getNombre());
        assertEquals("C", result.get(1).getNombre());
    }
}

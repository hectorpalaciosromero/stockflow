package com.stockflow.productservice.service;

import com.stockflow.productservice.dto.ProductoRequest;
import com.stockflow.productservice.dto.ProductoResponse;
import com.stockflow.productservice.exception.ResourceNotFoundException;
import com.stockflow.productservice.model.Categoria;
import com.stockflow.productservice.model.Producto;
import com.stockflow.productservice.repository.CategoriaRepository;
import com.stockflow.productservice.repository.ProductoRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductoServiceTest {

    @Mock
    private ProductoRepository productoRepository;

    @Mock
    private CategoriaRepository categoriaRepository;

    @InjectMocks
    private ProductoService productoService;

    @Test
    @DisplayName("crear() - producto nuevo con categoría se guarda correctamente")
    void crearProductoConCategoria() {
        Categoria categoria = Categoria.builder().id(1L).nombre("Electrónica").activo(true).build();
        ProductoRequest request = ProductoRequest.builder()
                .codigoSku("ELEC-001")
                .nombre("Laptop HP")
                .descripcion("Laptop 15 pulgadas")
                .precio(new BigDecimal("2500.00"))
                .categoriaId(1L)
                .build();

        Producto guardado = Producto.builder()
                .id(1L)
                .codigoSku("ELEC-001")
                .nombre("Laptop HP")
                .descripcion("Laptop 15 pulgadas")
                .precio(new BigDecimal("2500.00"))
                .categoria(categoria)
                .activo(true)
                .build();

        when(productoRepository.existsByCodigoSku("ELEC-001")).thenReturn(false);
        when(categoriaRepository.findById(1L)).thenReturn(Optional.of(categoria));
        when(productoRepository.save(any(Producto.class))).thenReturn(guardado);

        ProductoResponse response = productoService.crear(request);

        assertNotNull(response);
        assertEquals("ELEC-001", response.getCodigoSku());
        assertEquals("Laptop HP", response.getNombre());
        assertEquals(new BigDecimal("2500.00"), response.getPrecio());
        assertEquals("Electrónica", response.getCategoriaNombre());
        assertTrue(response.getActivo());

        verify(productoRepository).existsByCodigoSku("ELEC-001");
        verify(productoRepository).save(any(Producto.class));
    }

    @Test
    @DisplayName("crear() - SKU duplicado lanza IllegalArgumentException")
    void crearProductoSkuDuplicado() {
        ProductoRequest request = ProductoRequest.builder()
                .codigoSku("ELEC-001")
                .nombre("Laptop HP")
                .precio(new BigDecimal("2500.00"))
                .build();

        when(productoRepository.existsByCodigoSku("ELEC-001")).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> productoService.crear(request));
        verify(productoRepository, never()).save(any());
    }

    @Test
    @DisplayName("obtenerPorId() - producto no encontrado lanza ResourceNotFoundException")
    void obtenerPorIdNoEncontrado() {
        when(productoRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> productoService.obtenerPorId(99L));
    }

    @Test
    @DisplayName("eliminar() - soft delete cambia activo a false")
    void eliminarProductoSoftDelete() {
        Producto producto = Producto.builder()
                .id(1L).codigoSku("ELEC-001").nombre("Laptop")
                .precio(new BigDecimal("2500.00")).activo(true).build();

        when(productoRepository.findById(1L)).thenReturn(Optional.of(producto));
        when(productoRepository.save(any(Producto.class))).thenReturn(producto);

        productoService.eliminar(1L);

        assertFalse(producto.getActivo());
        verify(productoRepository).save(producto);
    }

    @Test
    @DisplayName("listarActivos() - retorna solo productos activos como DTOs")
    void listarActivos() {
        Producto p1 = Producto.builder().id(1L).codigoSku("A").nombre("P1")
                .precio(BigDecimal.TEN).activo(true).build();
        Producto p2 = Producto.builder().id(2L).codigoSku("B").nombre("P2")
                .precio(BigDecimal.ONE).activo(true).build();

        when(productoRepository.findByActivoTrue()).thenReturn(List.of(p1, p2));

        List<ProductoResponse> result = productoService.listarActivos();

        assertEquals(2, result.size());
        assertEquals("A", result.get(0).getCodigoSku());
        assertEquals("B", result.get(1).getCodigoSku());
    }
}

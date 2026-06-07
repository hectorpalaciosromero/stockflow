package com.stockflow.inventoryservice.service;

import com.stockflow.inventoryservice.dto.MovimientoStockResponse;
import com.stockflow.inventoryservice.dto.StockInicializarRequest;
import com.stockflow.inventoryservice.dto.StockRequest;
import com.stockflow.inventoryservice.dto.StockResponse;
import com.stockflow.inventoryservice.exception.InsufficientStockException;
import com.stockflow.inventoryservice.exception.ResourceNotFoundException;
import com.stockflow.inventoryservice.model.MovimientoStock;
import com.stockflow.inventoryservice.model.Stock;
import com.stockflow.inventoryservice.model.enums.TipoMovimiento;
import com.stockflow.inventoryservice.repository.MovimientoStockRepository;
import com.stockflow.inventoryservice.repository.StockRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InventoryServiceTest {

    @Mock
    private StockRepository stockRepository;

    @Mock
    private MovimientoStockRepository movimientoRepository;

    @InjectMocks
    private InventoryService inventoryService;

    @Test
    @DisplayName("inicializar() - crea stock nuevo con cantidad inicial y registra movimiento")
    void inicializarStock() {
        StockInicializarRequest request = StockInicializarRequest.builder()
                .productoId(1L).cantidadInicial(100).stockMinimo(10).ubicacionAlmacen("A-1").build();

        Stock stockGuardado = Stock.builder()
                .id(1L).productoId(1L).cantidadDisponible(100)
                .cantidadReservada(0).stockMinimo(10).ubicacionAlmacen("A-1").build();

        when(stockRepository.existsByProductoId(1L)).thenReturn(false);
        when(stockRepository.save(any(Stock.class))).thenReturn(stockGuardado);

        StockResponse response = inventoryService.inicializar(request);

        assertEquals(100, response.getCantidadDisponible());
        assertEquals(10, response.getStockMinimo());
        assertEquals("A-1", response.getUbicacionAlmacen());
        assertFalse(response.getStockBajo());

        verify(movimientoRepository).save(any(MovimientoStock.class));
    }

    @Test
    @DisplayName("inicializar() - producto ya tiene stock lanza IllegalArgumentException")
    void inicializarStockDuplicado() {
        StockInicializarRequest request = StockInicializarRequest.builder()
                .productoId(1L).cantidadInicial(50).build();

        when(stockRepository.existsByProductoId(1L)).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> inventoryService.inicializar(request));
        verify(stockRepository, never()).save(any());
    }

    @Test
    @DisplayName("registrarSalida() - stock suficiente descuenta correctamente")
    void registrarSalidaExitosa() {
        Stock stock = Stock.builder()
                .id(1L).productoId(1L).cantidadDisponible(50).cantidadReservada(0).stockMinimo(10).build();

        StockRequest request = StockRequest.builder()
                .productoId(1L).cantidad(20).motivo("Venta").build();

        when(stockRepository.findByProductoId(1L)).thenReturn(Optional.of(stock));
        when(stockRepository.save(any(Stock.class))).thenReturn(stock);

        StockResponse response = inventoryService.registrarSalida(request);

        assertEquals(30, stock.getCantidadDisponible());
        verify(movimientoRepository).save(any(MovimientoStock.class));
    }

    @Test
    @DisplayName("registrarSalida() - stock insuficiente lanza InsufficientStockException")
    void registrarSalidaStockInsuficiente() {
        Stock stock = Stock.builder()
                .id(1L).productoId(1L).cantidadDisponible(5).cantidadReservada(0).stockMinimo(10).build();

        StockRequest request = StockRequest.builder()
                .productoId(1L).cantidad(20).motivo("Venta").build();

        when(stockRepository.findByProductoId(1L)).thenReturn(Optional.of(stock));

        InsufficientStockException ex = assertThrows(
                InsufficientStockException.class, () -> inventoryService.registrarSalida(request));

        assertTrue(ex.getMessage().contains("Disponible: 5"));
        assertTrue(ex.getMessage().contains("Solicitado: 20"));
        verify(stockRepository, never()).save(any());
    }

    @Test
    @DisplayName("registrarEntrada() - incrementa stock disponible")
    void registrarEntradaExitosa() {
        Stock stock = Stock.builder()
                .id(1L).productoId(1L).cantidadDisponible(30).cantidadReservada(0).stockMinimo(10).build();

        StockRequest request = StockRequest.builder()
                .productoId(1L).cantidad(25).motivo("Reposición").build();

        when(stockRepository.findByProductoId(1L)).thenReturn(Optional.of(stock));
        when(stockRepository.save(any(Stock.class))).thenReturn(stock);

        inventoryService.registrarEntrada(request);

        assertEquals(55, stock.getCantidadDisponible());
        verify(movimientoRepository).save(any(MovimientoStock.class));
    }

    @Test
    @DisplayName("obtenerPorProductoId() - producto sin stock lanza ResourceNotFoundException")
    void obtenerPorProductoIdNoEncontrado() {
        when(stockRepository.findByProductoId(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> inventoryService.obtenerPorProductoId(99L));
    }

    @Test
    @DisplayName("obtenerStockBajo() - identifica correctamente productos bajo mínimo")
    void obtenerStockBajo() {
        Stock stockBajo = Stock.builder()
                .id(1L).productoId(1L).cantidadDisponible(3).cantidadReservada(0).stockMinimo(10).build();

        when(stockRepository.findStockBajo()).thenReturn(List.of(stockBajo));

        List<StockResponse> result = inventoryService.obtenerStockBajo();

        assertEquals(1, result.size());
        assertTrue(result.get(0).getStockBajo());
    }
}

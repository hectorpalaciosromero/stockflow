package com.stockflow.inventoryservice.service;

import com.stockflow.inventoryservice.dto.StockInicializarRequest;
import com.stockflow.inventoryservice.dto.StockRequest;
import com.stockflow.inventoryservice.dto.MovimientoStockResponse;
import com.stockflow.inventoryservice.dto.StockResponse;
import com.stockflow.inventoryservice.exception.InsufficientStockException;
import com.stockflow.inventoryservice.exception.ResourceNotFoundException;
import com.stockflow.inventoryservice.model.MovimientoStock;
import com.stockflow.inventoryservice.model.Stock;
import com.stockflow.inventoryservice.model.enums.TipoMovimiento;
import com.stockflow.inventoryservice.repository.MovimientoStockRepository;
import com.stockflow.inventoryservice.repository.StockRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final StockRepository stockRepository;
    private final MovimientoStockRepository movimientoRepository;

    public List<StockResponse> listarTodo() {
        return stockRepository.findAll()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public StockResponse obtenerPorProductoId(Long productoId) {
        Stock stock = stockRepository.findByProductoId(productoId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró stock para el producto ID: " + productoId));
        return toResponse(stock);
    }

    @Transactional
    public StockResponse inicializar(StockInicializarRequest request) {
        if (stockRepository.existsByProductoId(request.getProductoId())) {
            throw new IllegalArgumentException(
                    "Ya existe un registro de stock para el producto ID: " + request.getProductoId());
        }

        Stock stock = Stock.builder()
                .productoId(request.getProductoId())
                .cantidadDisponible(request.getCantidadInicial())
                .cantidadReservada(0)
                .stockMinimo(request.getStockMinimo() != null ? request.getStockMinimo() : 10)
                .ubicacionAlmacen(request.getUbicacionAlmacen())
                .build();

        stock = stockRepository.save(stock);

        registrarMovimiento(request.getProductoId(), TipoMovimiento.ENTRADA,
                request.getCantidadInicial(), "Stock inicial");

        return toResponse(stock);
    }

    @Transactional
    public StockResponse registrarEntrada(StockRequest request) {
        Stock stock = stockRepository.findByProductoId(request.getProductoId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró stock para el producto ID: " + request.getProductoId()));

        stock.setCantidadDisponible(stock.getCantidadDisponible() + request.getCantidad());
        stock = stockRepository.save(stock);

        registrarMovimiento(request.getProductoId(), TipoMovimiento.ENTRADA,
                request.getCantidad(), request.getMotivo() != null ? request.getMotivo() : "Entrada de mercancía");

        return toResponse(stock);
    }

    @Transactional
    public StockResponse registrarSalida(StockRequest request) {
        Stock stock = stockRepository.findByProductoId(request.getProductoId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró stock para el producto ID: " + request.getProductoId()));

        if (stock.getCantidadDisponible() < request.getCantidad()) {
            throw new InsufficientStockException(
                    "Stock insuficiente para el producto ID: " + request.getProductoId()
                            + ". Disponible: " + stock.getCantidadDisponible()
                            + ", Solicitado: " + request.getCantidad());
        }

        stock.setCantidadDisponible(stock.getCantidadDisponible() - request.getCantidad());
        stock = stockRepository.save(stock);

        registrarMovimiento(request.getProductoId(), TipoMovimiento.SALIDA,
                request.getCantidad(), request.getMotivo() != null ? request.getMotivo() : "Salida por pedido");

        return toResponse(stock);
    }

    public List<StockResponse> obtenerStockBajo() {
        return stockRepository.findStockBajo()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<MovimientoStockResponse> obtenerMovimientos(Long productoId) {
        return movimientoRepository.findByProductoIdOrderByFechaDesc(productoId)
                .stream()
                .map(this::toMovimientoResponse)
                .collect(Collectors.toList());
    }

    private void registrarMovimiento(Long productoId, TipoMovimiento tipo, Integer cantidad, String motivo) {
        MovimientoStock movimiento = MovimientoStock.builder()
                .productoId(productoId)
                .tipoMovimiento(tipo)
                .cantidad(cantidad)
                .motivo(motivo)
                .build();
        movimientoRepository.save(movimiento);
    }

    private StockResponse toResponse(Stock stock) {
        return StockResponse.builder()
                .id(stock.getId())
                .productoId(stock.getProductoId())
                .cantidadDisponible(stock.getCantidadDisponible())
                .cantidadReservada(stock.getCantidadReservada())
                .stockMinimo(stock.getStockMinimo())
                .ubicacionAlmacen(stock.getUbicacionAlmacen())
                .stockBajo(stock.getCantidadDisponible() <= stock.getStockMinimo())
                .build();
    }

    private MovimientoStockResponse toMovimientoResponse(MovimientoStock movimiento) {
        return MovimientoStockResponse.builder()
                .id(movimiento.getId())
                .productoId(movimiento.getProductoId())
                .tipoMovimiento(movimiento.getTipoMovimiento().name())
                .cantidad(movimiento.getCantidad())
                .motivo(movimiento.getMotivo())
                .fecha(movimiento.getFecha())
                .build();
    }
}

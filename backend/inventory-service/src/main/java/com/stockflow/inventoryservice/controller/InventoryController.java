package com.stockflow.inventoryservice.controller;

import com.stockflow.inventoryservice.dto.StockInicializarRequest;
import com.stockflow.inventoryservice.dto.StockRequest;
import com.stockflow.inventoryservice.dto.StockResponse;
import com.stockflow.inventoryservice.dto.MovimientoStockResponse;
import com.stockflow.inventoryservice.service.InventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventario")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping
    public ResponseEntity<List<StockResponse>> listarTodo() {
        return ResponseEntity.ok(inventoryService.listarTodo());
    }

    @GetMapping("/producto/{productoId}")
    public ResponseEntity<StockResponse> obtenerPorProductoId(@PathVariable Long productoId) {
        return ResponseEntity.ok(inventoryService.obtenerPorProductoId(productoId));
    }

    @PostMapping("/inicializar")
    public ResponseEntity<StockResponse> inicializar(@Valid @RequestBody StockInicializarRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(inventoryService.inicializar(request));
    }

    @PutMapping("/entrada")
    public ResponseEntity<StockResponse> registrarEntrada(@Valid @RequestBody StockRequest request) {
        return ResponseEntity.ok(inventoryService.registrarEntrada(request));
    }

    @PutMapping("/salida")
    public ResponseEntity<StockResponse> registrarSalida(@Valid @RequestBody StockRequest request) {
        return ResponseEntity.ok(inventoryService.registrarSalida(request));
    }

    @GetMapping("/stock-bajo")
    public ResponseEntity<List<StockResponse>> stockBajo() {
        return ResponseEntity.ok(inventoryService.obtenerStockBajo());
    }

    @GetMapping("/movimientos/{productoId}")
    public ResponseEntity<List<MovimientoStockResponse>> movimientos(@PathVariable Long productoId) {
        return ResponseEntity.ok(inventoryService.obtenerMovimientos(productoId));
    }
}

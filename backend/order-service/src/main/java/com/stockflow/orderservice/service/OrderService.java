package com.stockflow.orderservice.service;

import com.stockflow.orderservice.client.UserClient;
import com.stockflow.orderservice.client.InventoryClient;
import com.stockflow.orderservice.client.ProductClient;
import com.stockflow.orderservice.dto.*;
import com.stockflow.orderservice.exception.ResourceNotFoundException;
import com.stockflow.orderservice.model.DetallePedido;
import com.stockflow.orderservice.model.Pedido;
import com.stockflow.orderservice.model.enums.EstadoPedido;
import com.stockflow.orderservice.repository.PedidoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.core.AmqpTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final PedidoRepository pedidoRepository;
    private final UserClient userClient;
    private final ProductClient productClient;
    private final InventoryClient inventoryClient;
    private final AmqpTemplate rabbitTemplate;

    @Value("${stockflow.rabbitmq.exchange}")
    private String exchange;

    @Value("${stockflow.rabbitmq.routing.order-created}")
    private String orderCreatedRoutingKey;

    @Transactional
    public PedidoResponse crearPedido(PedidoRequest request) {
        log.info("Creando pedido para cliente ID: {}", request.getClienteId());

        ClienteResponse cliente;
        try {
            cliente = userClient.getCliente(request.getClienteId());
            log.info("Cliente validado: {} {}", cliente.getNombre(), cliente.getApellido());
        } catch (Exception e) {
            throw new ResourceNotFoundException("No se pudo validar el cliente con ID: " + request.getClienteId()
                    + ". Verifique que el cliente exista.");
        }

        List<DetallePedido> detalles = new ArrayList<>();
        BigDecimal totalPedido = BigDecimal.ZERO;

        for (DetallePedidoRequest item : request.getDetalles()) {
            ProductoResponse producto;
            try {
                producto = productClient.getProducto(item.getProductoId());
            } catch (Exception e) {
                throw new ResourceNotFoundException("No se encontró el producto con ID: " + item.getProductoId());
            }

            StockResponse stock;
            try {
                stock = inventoryClient.getStock(item.getProductoId());
            } catch (Exception e) {
                throw new ResourceNotFoundException("No se pudo verificar el stock del producto: " + producto.getNombre());
            }

            if (stock.getCantidadDisponible() < item.getCantidad()) {
                throw new IllegalArgumentException("Stock insuficiente para '" + producto.getNombre()
                        + "'. Disponible: " + stock.getCantidadDisponible()
                        + ", Solicitado: " + item.getCantidad());
            }

            BigDecimal subtotal = producto.getPrecio().multiply(BigDecimal.valueOf(item.getCantidad()));
            totalPedido = totalPedido.add(subtotal);

            DetallePedido detalle = DetallePedido.builder()
                    .productoId(producto.getId())
                    .nombreProducto(producto.getNombre())
                    .cantidad(item.getCantidad())
                    .precioUnitario(producto.getPrecio())
                    .subtotal(subtotal)
                    .build();
            detalles.add(detalle);
        }

        String numeroPedido = generarNumeroPedido();

        Pedido pedido = Pedido.builder()
                .numeroPedido(numeroPedido)
                .clienteId(cliente.getId())
                .clienteNombre(cliente.getNombre() + " " + cliente.getApellido())
                .estado(EstadoPedido.CREADO)
                .fechaPedido(LocalDateTime.now())
                .total(totalPedido)
                .observaciones(request.getObservaciones())
                .detalles(new ArrayList<>())
                .build();

        for (DetallePedido detalle : detalles) {
            detalle.setPedido(pedido);
            pedido.getDetalles().add(detalle);
        }

        pedido = pedidoRepository.save(pedido);
        log.info("Pedido {} guardado en estado CREADO. Total: {}", numeroPedido, totalPedido);

        OrderCreatedEvent event = OrderCreatedEvent.builder()
                .numeroPedido(pedido.getNumeroPedido())
                .clienteId(pedido.getClienteId())
                .clienteNombre(pedido.getClienteNombre())
                .total(pedido.getTotal())
                .fechaPedido(pedido.getFechaPedido())
                .detalles(pedido.getDetalles().stream()
                        .map(d -> OrderCreatedEvent.DetalleEvent.builder()
                                .productoId(d.getProductoId())
                                .nombreProducto(d.getNombreProducto())
                                .cantidad(d.getCantidad())
                                .subtotal(d.getSubtotal())
                                .build())
                        .collect(Collectors.toList()))
                .build();

        rabbitTemplate.convertAndSend(exchange, orderCreatedRoutingKey, event);
        log.info("Evento OrderCreatedEvent publicado para pedido {}", numeroPedido);

        return toResponse(pedido);
    }

    public List<PedidoResponse> listarTodos() {
        return pedidoRepository.findAll()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public PedidoResponse obtenerPorId(Long id) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido no encontrado con ID: " + id));
        return toResponse(pedido);
    }

    public List<PedidoResponse> listarPorCliente(Long clienteId) {
        return pedidoRepository.findByClienteId(clienteId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<PedidoResponse> listarPorEstado(EstadoPedido estado) {
        return pedidoRepository.findByEstado(estado)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public PedidoResponse cambiarEstado(Long id, CambioEstadoRequest request) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido no encontrado con ID: " + id));

        log.info("Cambiando estado del pedido {} de {} a {}",
                pedido.getNumeroPedido(), pedido.getEstado(), request.getNuevoEstado());

        pedido.setEstado(request.getNuevoEstado());
        pedido = pedidoRepository.save(pedido);

        return toResponse(pedido);
    }

    @Transactional
    public PedidoResponse cancelarPedido(Long id) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido no encontrado con ID: " + id));

        if (pedido.getEstado() == EstadoPedido.CANCELADO) {
            throw new IllegalArgumentException("El pedido ya está cancelado");
        }

        if (pedido.getEstado() == EstadoPedido.ENTREGADO) {
            throw new IllegalArgumentException("No se puede cancelar un pedido ya entregado");
        }

        pedido.setEstado(EstadoPedido.CANCELADO);
        pedido = pedidoRepository.save(pedido);

        log.info("Pedido {} cancelado", pedido.getNumeroPedido());
        return toResponse(pedido);
    }

    @Transactional
    public PedidoResponse cambiarEstadoPorNumero(String numeroPedido, CambioEstadoRequest request) {
        Pedido pedido = pedidoRepository.findByNumeroPedido(numeroPedido)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido no encontrado con Numero: " + numeroPedido));

        log.info("Cambiando estado del pedido {} de {} a {}",
                pedido.getNumeroPedido(), pedido.getEstado(), request.getNuevoEstado());

        pedido.setEstado(request.getNuevoEstado());
        pedido = pedidoRepository.save(pedido);

        return toResponse(pedido);
    }

    private static final java.security.SecureRandom SECURE_RANDOM = new java.security.SecureRandom();

    private String generarNumeroPedido() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        int random = SECURE_RANDOM.nextInt(1000);
        return "PED-" + timestamp + "-" + String.format("%03d", random);
    }

    private PedidoResponse toResponse(Pedido pedido) {
        List<DetallePedidoResponse> detallesResponse = pedido.getDetalles()
                .stream()
                .map(d -> DetallePedidoResponse.builder()
                        .id(d.getId())
                        .productoId(d.getProductoId())
                        .nombreProducto(d.getNombreProducto())
                        .cantidad(d.getCantidad())
                        .precioUnitario(d.getPrecioUnitario())
                        .subtotal(d.getSubtotal())
                        .build())
                .collect(Collectors.toList());

        return PedidoResponse.builder()
                .id(pedido.getId())
                .numeroPedido(pedido.getNumeroPedido())
                .clienteId(pedido.getClienteId())
                .clienteNombre(pedido.getClienteNombre())
                .estado(pedido.getEstado().name())
                .fechaPedido(pedido.getFechaPedido())
                .total(pedido.getTotal())
                .observaciones(pedido.getObservaciones())
                .detalles(detallesResponse)
                .build();
    }
}

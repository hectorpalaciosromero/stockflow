package com.stockflow.inventoryservice.listener;

import com.stockflow.inventoryservice.dto.OrderCreatedEvent;
import com.stockflow.inventoryservice.dto.StockFailedEvent;
import com.stockflow.inventoryservice.dto.StockRequest;
import com.stockflow.inventoryservice.dto.StockReservedEvent;
import com.stockflow.inventoryservice.service.InventoryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.core.AmqpTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class InventoryEventListener {

    private final InventoryService inventoryService;
    private final AmqpTemplate rabbitTemplate;

    @Value("${stockflow.rabbitmq.exchange}")
    private String exchange;

    @Value("${stockflow.rabbitmq.routing.stock-reserved}")
    private String stockReservedRoutingKey;

    @Value("${stockflow.rabbitmq.routing.stock-failed}")
    private String stockFailedRoutingKey;

    @RabbitListener(queues = "stockflow.order.queue")
    public void consumeOrderCreatedEvent(OrderCreatedEvent event) {
        log.info("Evento OrderCreatedEvent recibido para pedido: {}", event.getNumeroPedido());

        try {
            for (OrderCreatedEvent.DetalleEvent detalle : event.getDetalles()) {
                var stock = inventoryService.obtenerPorProductoId(detalle.getProductoId());
                if (stock.getCantidadDisponible() < detalle.getCantidad()) {
                    throw new RuntimeException("Stock insuficiente para producto ID: " + detalle.getProductoId());
                }
            }

            for (OrderCreatedEvent.DetalleEvent detalle : event.getDetalles()) {
                StockRequest request = new StockRequest();
                request.setProductoId(detalle.getProductoId());
                request.setCantidad(detalle.getCantidad());
                request.setMotivo("Pedido de venta " + event.getNumeroPedido());
                inventoryService.registrarSalida(request);
            }

            log.info("Stock reservado exitosamente para pedido {}", event.getNumeroPedido());
            StockReservedEvent reservedEvent = new StockReservedEvent(event.getNumeroPedido());
            rabbitTemplate.convertAndSend(exchange, stockReservedRoutingKey, reservedEvent);

        } catch (Exception e) {
            log.error("Fallo al reservar stock para pedido {}: {}", event.getNumeroPedido(), e.getMessage());
            StockFailedEvent failedEvent = new StockFailedEvent(event.getNumeroPedido(), e.getMessage());
            rabbitTemplate.convertAndSend(exchange, stockFailedRoutingKey, failedEvent);
        }
    }
}

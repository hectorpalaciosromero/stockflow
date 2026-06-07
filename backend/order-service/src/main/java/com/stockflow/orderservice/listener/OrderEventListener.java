package com.stockflow.orderservice.listener;

import com.stockflow.orderservice.dto.CambioEstadoRequest;
import com.stockflow.orderservice.dto.StockFailedEvent;
import com.stockflow.orderservice.dto.StockReservedEvent;
import com.stockflow.orderservice.model.enums.EstadoPedido;
import com.stockflow.orderservice.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventListener {

    private final OrderService orderService;

    @RabbitListener(queues = "${stockflow.rabbitmq.queue.stock-reserved}")
    public void handleStockReservedEvent(StockReservedEvent event) {
        log.info("Evento StockReservado recibido para pedido: {}", event.getNumeroPedido());
        CambioEstadoRequest request = new CambioEstadoRequest();
        request.setNuevoEstado(EstadoPedido.CONFIRMADO);
        orderService.cambiarEstadoPorNumero(event.getNumeroPedido(), request);
    }

    @RabbitListener(queues = "${stockflow.rabbitmq.queue.stock-failed}")
    public void handleStockFailedEvent(StockFailedEvent event) {
        log.error("Evento StockFallido recibido para pedido: {}. Razón: {}", event.getNumeroPedido(), event.getRazon());
        CambioEstadoRequest request = new CambioEstadoRequest();
        request.setNuevoEstado(EstadoPedido.CANCELADO);
        orderService.cambiarEstadoPorNumero(event.getNumeroPedido(), request);
    }
}

package com.stockflow.notificationservice.listener;

import com.stockflow.notificationservice.dto.OrderCreatedEvent;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;


@Component
@Slf4j
public class NotificationListener {

    @RabbitListener(queues = "${stockflow.rabbitmq.queue.notification}")
    public void consumeOrderCreatedEvent(OrderCreatedEvent event) {
        log.info("Procesando notificación para pedido: {} | Cliente ID: {} | Total: {}",
                event.getNumeroPedido(), event.getClienteId(), event.getTotal());


        log.info("Notificación procesada exitosamente para pedido: {}", event.getNumeroPedido());
    }
}

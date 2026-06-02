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
        log.info("Iniciando proceso de notificación para pedido: {}", event.getNumeroPedido());
        
        try {
            // TODO: reemplazar este sleep por la integracion real con SendGrid o AWS SES
            Thread.sleep(3000);
            
            log.info("Notificación procesada. Pedido: {} | Cliente: {} | Total: {}", 
                     event.getNumeroPedido(), event.getClienteId(), event.getTotal());
            
        } catch (InterruptedException e) {
            log.error("Interrupción durante el envío de notificación. Pedido: {}", event.getNumeroPedido(), e);
            Thread.currentThread().interrupt();
        }
    }
}

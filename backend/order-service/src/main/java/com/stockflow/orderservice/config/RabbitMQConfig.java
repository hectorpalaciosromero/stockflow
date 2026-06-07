package com.stockflow.orderservice.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    @Value("${stockflow.rabbitmq.exchange}")
    private String exchange;

    @Value("${stockflow.rabbitmq.queue.stock-reserved}")
    private String stockReservedQueue;

    @Value("${stockflow.rabbitmq.queue.stock-failed}")
    private String stockFailedQueue;

    @Value("${stockflow.rabbitmq.routing.stock-reserved}")
    private String stockReservedRoutingKey;

    @Value("${stockflow.rabbitmq.routing.stock-failed}")
    private String stockFailedRoutingKey;

    @Bean
    public Queue stockReservedQueue() {
        return new Queue(stockReservedQueue, true);
    }

    @Bean
    public Queue stockFailedQueue() {
        return new Queue(stockFailedQueue, true);
    }

    @Bean
    public TopicExchange exchange() {
        return new TopicExchange(exchange);
    }

    @Bean
    public Binding bindingStockReserved(TopicExchange exchange) {
        return BindingBuilder.bind(stockReservedQueue()).to(exchange).with(stockReservedRoutingKey);
    }

    @Bean
    public Binding bindingStockFailed(TopicExchange exchange) {
        return BindingBuilder.bind(stockFailedQueue()).to(exchange).with(stockFailedRoutingKey);
    }

    @Bean
    public MessageConverter converter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate amqpTemplate(ConnectionFactory connectionFactory) {
        RabbitTemplate rabbitTemplate = new RabbitTemplate(connectionFactory);
        rabbitTemplate.setMessageConverter(converter());
        return rabbitTemplate;
    }
}

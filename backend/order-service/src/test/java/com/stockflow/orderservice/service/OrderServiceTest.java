package com.stockflow.orderservice.service;

import com.stockflow.orderservice.client.CustomerClient;
import com.stockflow.orderservice.client.InventoryClient;
import com.stockflow.orderservice.client.ProductClient;
import com.stockflow.orderservice.dto.*;
import com.stockflow.orderservice.model.Pedido;
import com.stockflow.orderservice.repository.PedidoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.amqp.core.AmqpTemplate;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class OrderServiceTest {

    @Mock
    private PedidoRepository pedidoRepository;

    @Mock
    private CustomerClient customerClient;

    @Mock
    private ProductClient productClient;

    @Mock
    private InventoryClient inventoryClient;

    @Mock
    private AmqpTemplate rabbitTemplate;

    @InjectMocks
    private OrderService orderService;

    private PedidoRequest pedidoRequest;

    @BeforeEach
    void setUp() {
        DetallePedidoRequest detalleRequest = new DetallePedidoRequest();
        detalleRequest.setProductoId(101L);
        detalleRequest.setCantidad(2);

        pedidoRequest = new PedidoRequest();
        pedidoRequest.setClienteId(1L);
        pedidoRequest.setObservaciones("Entregar por la tarde");
        pedidoRequest.setDetalles(List.of(detalleRequest));

        ReflectionTestUtils.setField(orderService, "exchange", "stockflow.exchange");
        ReflectionTestUtils.setField(orderService, "orderCreatedRoutingKey", "order.created.routing.key");
    }

    @Test
    void crearPedido_Exito() {

        ClienteResponse clienteMock = new ClienteResponse();
        clienteMock.setId(1L);
        clienteMock.setNombre("Hector");
        clienteMock.setApellido("Palacios");

        ProductoResponse productoMock = new ProductoResponse();
        productoMock.setId(101L);
        productoMock.setNombre("Laptop Gamer");
        productoMock.setPrecio(new BigDecimal("1500.00"));

        StockResponse stockMock = new StockResponse();
        stockMock.setCantidadDisponible(10);

        when(customerClient.getCliente(anyLong())).thenReturn(clienteMock);
        when(productClient.getProducto(anyLong())).thenReturn(productoMock);
        when(inventoryClient.getStock(anyLong())).thenReturn(stockMock);

        Pedido pedidoGuardado = new Pedido();
        pedidoGuardado.setId(500L);
        pedidoGuardado.setNumeroPedido("PED-TEST-123");
        when(pedidoRepository.save(any(Pedido.class))).thenAnswer(invocation -> {
            Pedido p = invocation.getArgument(0);
            p.setId(500L);
            return p;
        });


        PedidoResponse response = orderService.crearPedido(pedidoRequest);


        assertNotNull(response);
        assertEquals(500L, response.getId());
        assertEquals("CREADO", response.getEstado());
        assertEquals(new BigDecimal("3000.00"), response.getTotal());


        verify(customerClient, times(1)).getCliente(1L);
        verify(productClient, times(1)).getProducto(101L);
        verify(inventoryClient, times(1)).getStock(101L);
        verify(rabbitTemplate, times(1)).convertAndSend(eq("stockflow.exchange"), eq("order.created.routing.key"), any(OrderCreatedEvent.class));
        verify(pedidoRepository, times(1)).save(any(Pedido.class));
    }

    @Test
    void crearPedido_FallaPorFaltaDeStock() {

        ClienteResponse clienteMock = new ClienteResponse();
        clienteMock.setId(1L);
        clienteMock.setNombre("Hector");

        ProductoResponse productoMock = new ProductoResponse();
        productoMock.setId(101L);
        productoMock.setNombre("Laptop Gamer");

        StockResponse stockMock = new StockResponse();
        stockMock.setCantidadDisponible(1);

        when(customerClient.getCliente(anyLong())).thenReturn(clienteMock);
        when(productClient.getProducto(anyLong())).thenReturn(productoMock);
        when(inventoryClient.getStock(anyLong())).thenReturn(stockMock);


        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            orderService.crearPedido(pedidoRequest);
        });

        assertTrue(exception.getMessage().contains("Stock insuficiente para 'Laptop Gamer'"));


        verify(pedidoRepository, never()).save(any(Pedido.class));
        verify(rabbitTemplate, never()).convertAndSend(anyString(), anyString(), any(Object.class));
    }
}

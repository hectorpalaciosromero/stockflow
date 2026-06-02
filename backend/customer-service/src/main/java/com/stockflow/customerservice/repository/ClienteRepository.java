package com.stockflow.customerservice.repository;

import com.stockflow.customerservice.model.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    List<Cliente> findByActivoTrue();

    Optional<Cliente> findByRucDni(String rucDni);

    boolean existsByRucDni(String rucDni);

    boolean existsByEmail(String email);
}

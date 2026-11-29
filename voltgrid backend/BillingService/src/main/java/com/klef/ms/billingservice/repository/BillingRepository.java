package com.klef.ms.billingservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.klef.ms.billingservice.entity.Billing;

public interface BillingRepository extends JpaRepository<Billing, Long> {
}
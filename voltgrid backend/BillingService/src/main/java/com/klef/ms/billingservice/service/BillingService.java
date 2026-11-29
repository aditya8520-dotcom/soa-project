package com.klef.ms.billingservice.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.klef.ms.billingservice.entity.Billing;
import com.klef.ms.billingservice.repository.BillingRepository;

@Service
public class BillingService {

    private final BillingRepository billingRepository;

    public BillingService(BillingRepository billingRepository) {
        this.billingRepository = billingRepository;
    }

    public Billing createBilling(Billing billing) {

        double totalAmount =
                billing.getEnergyConsumed() * billing.getPricePerUnit();

        billing.setTotalAmount(totalAmount);

        return billingRepository.save(billing);
    }

    public List<Billing> getAllBillings() {
        return billingRepository.findAll();
    }

    public Billing getBillingById(Long id) {
        return billingRepository.findById(id).orElse(null);
    }

    public Billing updateBilling(Long id, Billing billing) {

        Billing existingBilling =
                billingRepository.findById(id).orElse(null);

        if (existingBilling == null) {
            return null;
        }

        existingBilling.setSessionId(billing.getSessionId());
        existingBilling.setUserId(billing.getUserId());
        existingBilling.setEnergyConsumed(billing.getEnergyConsumed());
        existingBilling.setPricePerUnit(billing.getPricePerUnit());
        existingBilling.setPaymentStatus(billing.getPaymentStatus());

        double totalAmount =
                billing.getEnergyConsumed() * billing.getPricePerUnit();

        existingBilling.setTotalAmount(totalAmount);

        return billingRepository.save(existingBilling);
    }

    public void deleteBilling(Long id) {
        billingRepository.deleteById(id);
    }
}
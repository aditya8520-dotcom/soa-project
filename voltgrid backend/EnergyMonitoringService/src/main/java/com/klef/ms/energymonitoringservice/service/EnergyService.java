
package com.klef.ms.energymonitoringservice.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.klef.ms.energymonitoringservice.entity.EnergyRecord;
import com.klef.ms.energymonitoringservice.repository.EnergyRepository;

@Service
public class EnergyService {

    private final EnergyRepository repository;

    public EnergyService(EnergyRepository repository) {
        this.repository = repository;
    }

    public EnergyRecord addEnergy(EnergyRecord energy) {

        energy.setEnergyAvailable(
            energy.getPowerCapacity() - energy.getEnergyConsumed()
        );

        return repository.save(energy);
    }

    public List<EnergyRecord> getAllEnergy() {
        return repository.findAll();
    }

    public EnergyRecord getEnergyById(Long id) {
        return repository.findById(id)
            .orElseThrow(() ->
                new RuntimeException("Energy record not found"));
    }

    public List<EnergyRecord> getByStationId(Long stationId) {
        return repository.findByStationId(stationId);
    }

    public EnergyRecord updateEnergy(Long id, EnergyRecord energy) {

        EnergyRecord existing = getEnergyById(id);

        existing.setStationId(energy.getStationId());
        existing.setEnergyConsumed(energy.getEnergyConsumed());
        existing.setPowerCapacity(energy.getPowerCapacity());
        existing.setUnit(energy.getUnit());

        existing.setEnergyAvailable(
            energy.getPowerCapacity() - energy.getEnergyConsumed()
        );

        return repository.save(existing);
    }

    public void deleteEnergy(Long id) {
        repository.delete(getEnergyById(id));
    }
}

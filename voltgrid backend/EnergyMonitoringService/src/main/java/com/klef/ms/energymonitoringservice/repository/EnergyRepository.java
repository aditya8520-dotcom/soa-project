
package com.klef.ms.energymonitoringservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.klef.ms.energymonitoringservice.entity.EnergyRecord;

public interface EnergyRepository
        extends JpaRepository<EnergyRecord, Long> {

    List<EnergyRecord> findByStationId(Long stationId);
}

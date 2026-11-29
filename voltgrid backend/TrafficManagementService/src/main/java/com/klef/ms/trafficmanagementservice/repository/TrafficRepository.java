
package com.klef.ms.trafficmanagementservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.klef.ms.trafficmanagementservice.entity.TrafficRecord;

public interface TrafficRepository
        extends JpaRepository<TrafficRecord, Long> {

    List<TrafficRecord> findByStationId(Long stationId);
}

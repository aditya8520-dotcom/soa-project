
package com.klef.ms.trafficmanagementservice.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.klef.ms.trafficmanagementservice.entity.TrafficRecord;
import com.klef.ms.trafficmanagementservice.repository.TrafficRepository;

@Service
public class TrafficService {

    private final TrafficRepository repository;

    public TrafficService(TrafficRepository repository) {
        this.repository = repository;
    }

    public TrafficRecord addTraffic(TrafficRecord traffic) {
        return repository.save(traffic);
    }

    public List<TrafficRecord> getAllTraffic() {
        return repository.findAll();
    }

    public TrafficRecord getTrafficById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Traffic record not found"));
    }

    public List<TrafficRecord> getByStationId(Long stationId) {
        return repository.findByStationId(stationId);
    }

    public TrafficRecord updateTraffic(Long id, TrafficRecord traffic) {
        TrafficRecord existing = getTrafficById(id);

        existing.setStationId(traffic.getStationId());
        existing.setArea(traffic.getArea());
        existing.setTrafficLevel(traffic.getTrafficLevel());
        existing.setCongestionPercentage(traffic.getCongestionPercentage());
        existing.setEstimatedDelayMinutes(traffic.getEstimatedDelayMinutes());

        return repository.save(existing);
    }

    public void deleteTraffic(Long id) {
        repository.delete(getTrafficById(id));
    }
}


package com.klef.ms.trafficmanagementservice.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.klef.ms.trafficmanagementservice.entity.TrafficRecord;
import com.klef.ms.trafficmanagementservice.service.TrafficService;

@RestController
@RequestMapping("/traffic")
public class TrafficController {

    private final TrafficService service;

    public TrafficController(TrafficService service) {
        this.service = service;
    }

    @PostMapping
    public TrafficRecord addTraffic(@RequestBody TrafficRecord traffic) {
        return service.addTraffic(traffic);
    }

    @GetMapping
    public List<TrafficRecord> getAllTraffic() {
        return service.getAllTraffic();
    }

    @GetMapping("/{id}")
    public TrafficRecord getTrafficById(@PathVariable Long id) {
        return service.getTrafficById(id);
    }

    @GetMapping("/station/{stationId}")
    public List<TrafficRecord> getByStationId(
            @PathVariable Long stationId) {
        return service.getByStationId(stationId);
    }

    @PutMapping("/{id}")
    public TrafficRecord updateTraffic(
            @PathVariable Long id,
            @RequestBody TrafficRecord traffic) {
        return service.updateTraffic(id, traffic);
    }

    @DeleteMapping("/{id}")
    public String deleteTraffic(@PathVariable Long id) {
        service.deleteTraffic(id);
        return "Traffic record deleted successfully";
    }
}

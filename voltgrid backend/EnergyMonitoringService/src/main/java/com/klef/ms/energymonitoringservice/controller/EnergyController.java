
package com.klef.ms.energymonitoringservice.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.klef.ms.energymonitoringservice.entity.EnergyRecord;
import com.klef.ms.energymonitoringservice.service.EnergyService;

@RestController
@RequestMapping("/energy")
public class EnergyController {

    private final EnergyService service;

    public EnergyController(EnergyService service) {
        this.service = service;
    }

    @PostMapping
    public EnergyRecord addEnergy(@RequestBody EnergyRecord energy) {
        return service.addEnergy(energy);
    }

    @GetMapping
    public List<EnergyRecord> getAllEnergy() {
        return service.getAllEnergy();
    }

    @GetMapping("/{id}")
    public EnergyRecord getEnergyById(@PathVariable Long id) {
        return service.getEnergyById(id);
    }

    @GetMapping("/station/{stationId}")
    public List<EnergyRecord> getByStationId(
            @PathVariable Long stationId) {
        return service.getByStationId(stationId);
    }

    @PutMapping("/{id}")
    public EnergyRecord updateEnergy(
            @PathVariable Long id,
            @RequestBody EnergyRecord energy) {
        return service.updateEnergy(id, energy);
    }

    @DeleteMapping("/{id}")
    public String deleteEnergy(@PathVariable Long id) {
        service.deleteEnergy(id);
        return "Energy record deleted successfully";
    }
}

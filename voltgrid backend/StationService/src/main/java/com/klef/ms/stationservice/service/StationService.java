package com.klef.ms.stationservice.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.klef.ms.stationservice.entity.Station;
import com.klef.ms.stationservice.repository.StationRepository;

@Service
public class StationService {

    private final StationRepository stationRepository;

    public StationService(StationRepository stationRepository) {
        this.stationRepository = stationRepository;
    }

    public Station createStation(Station station) {
        return stationRepository.save(station);
    }

    public List<Station> getAllStations() {
        return stationRepository.findAll();
    }

    public Station getStationById(Long id) {
        return stationRepository.findById(id).orElse(null);
    }

    public Station updateStation(Long id, Station station) {

        Station existingStation = stationRepository.findById(id).orElse(null);

        if (existingStation == null) {
            return null;
        }

        existingStation.setStationName(station.getStationName());
        existingStation.setLocation(station.getLocation());
        existingStation.setTotalPorts(station.getTotalPorts());
        existingStation.setAvailablePorts(station.getAvailablePorts());
        existingStation.setStatus(station.getStatus());

        return stationRepository.save(existingStation);
    }

    public void deleteStation(Long id) {
        stationRepository.deleteById(id);
    }
}
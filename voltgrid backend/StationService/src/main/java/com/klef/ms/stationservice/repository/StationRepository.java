package com.klef.ms.stationservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.klef.ms.stationservice.entity.Station;

public interface StationRepository extends JpaRepository<Station, Long> {

}
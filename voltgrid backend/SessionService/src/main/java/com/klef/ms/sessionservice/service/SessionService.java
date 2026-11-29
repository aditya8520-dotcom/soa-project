package com.klef.ms.sessionservice.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.klef.ms.sessionservice.entity.Session;
import com.klef.ms.sessionservice.repository.SessionRepository;

@Service
public class SessionService {

    private final SessionRepository sessionRepository;

    public SessionService(SessionRepository sessionRepository) {
        this.sessionRepository = sessionRepository;
    }

    public Session createSession(Session session) {
        return sessionRepository.save(session);
    }

    public List<Session> getAllSessions() {
        return sessionRepository.findAll();
    }

    public Session getSessionById(Long id) {
        return sessionRepository.findById(id).orElse(null);
    }

    public Session updateSession(Long id, Session session) {

        Session existingSession =
                sessionRepository.findById(id).orElse(null);

        if (existingSession == null) {
            return null;
        }

        existingSession.setUserId(session.getUserId());
        existingSession.setStationId(session.getStationId());
        existingSession.setStartTime(session.getStartTime());
        existingSession.setEndTime(session.getEndTime());
        existingSession.setEnergyConsumed(session.getEnergyConsumed());
        existingSession.setStatus(session.getStatus());

        return sessionRepository.save(existingSession);
    }

    public void deleteSession(Long id) {
        sessionRepository.deleteById(id);
    }
}
package session

import (
	"sync"

	"github.com/google/uuid"
)

type Manager struct {
	mu       sync.RWMutex
	sessions map[string]*FlowSession
	// Map OAuth state parameter -> session ID for callback lookup
	stateMap map[string]string
}

func NewManager() *Manager {
	return &Manager{
		sessions: make(map[string]*FlowSession),
		stateMap: make(map[string]string),
	}
}

func (m *Manager) Create() *FlowSession {
	m.mu.Lock()
	defer m.mu.Unlock()

	id := uuid.New().String()
	sess := NewFlowSession(id)
	m.sessions[id] = sess
	return sess
}

func (m *Manager) Get(id string) (*FlowSession, bool) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	sess, ok := m.sessions[id]
	return sess, ok
}

// RegisterState maps an OAuth state parameter to a session ID.
func (m *Manager) RegisterState(state, sessionID string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.stateMap[state] = sessionID
}

// GetByState looks up a session by OAuth state parameter.
func (m *Manager) GetByState(state string) (*FlowSession, bool) {
	m.mu.RLock()
	sessionID, ok := m.stateMap[state]
	m.mu.RUnlock()
	if !ok {
		return nil, false
	}
	return m.Get(sessionID)
}

func (m *Manager) Delete(id string) {
	m.mu.Lock()
	defer m.mu.Unlock()

	if sess, ok := m.sessions[id]; ok {
		sess.Close()
		// Clean up state mapping
		for state, sid := range m.stateMap {
			if sid == id {
				delete(m.stateMap, state)
			}
		}
		delete(m.sessions, id)
	}
}

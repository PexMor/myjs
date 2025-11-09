import { useState } from 'preact/hooks'
import { useConfigStore, DEFAULT_CONFIG } from '../../stores/use-config-store'
import { base32encode, randBytes } from '../../utils/crypto'

interface Props {
  onClose: () => void
  onApply: () => void
}

const PREDEFINED_BROKERS = [
  { label: 'Mosquitto Test (Public)', value: 'wss://test.mosquitto.org:8081/mqtt' },
  { label: 'Localhost', value: 'ws://localhost:8083/mqtt' },
  { label: 'Custom...', value: '' }
]

export function ConfigModal({ onClose, onApply }: Props) {
  const { config, setConfig, connected, peerCount } = useConfigStore()
  const [broker, setBroker] = useState(config.broker)
  const [room, setRoom] = useState(config.room)
  const [secret, setSecret] = useState(config.secret)
  const [customBroker, setCustomBroker] = useState('')

  const handleGenerateKey = () => {
    const randomKey = base32encode(randBytes(32))
    setSecret(randomKey)
  }

  const handleApply = () => {
    const finalBroker = broker || customBroker
    if (!finalBroker) {
      alert('Broker URL is required')
      return
    }
    if (!room) {
      alert('Room name is required')
      return
    }
    setConfig({ broker: finalBroker, room, secret })
    onApply()
  }

  const connectionStatus = connected ? (
    <span className="connection-indicator">
      <span className="status-dot connected"></span>
      Connected {peerCount > 0 && `• ${peerCount} peers`}
    </span>
  ) : (
    <span className="connection-indicator">
      <span className="status-dot disconnected"></span>
      Disconnected
    </span>
  )

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Room Configuration</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <div className="mb-3">
              <label className="form-label">Connection Status</label>
              <div>{connectionStatus}</div>
            </div>

            <div className="mb-3">
              <label className="form-label">MQTT Broker</label>
              <select
                className="form-select"
                value={broker}
                onChange={(e) => setBroker((e.target as HTMLSelectElement).value)}
              >
                {PREDEFINED_BROKERS.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
              {broker === '' && (
                <input
                  type="text"
                  className="form-control mt-2"
                  placeholder="wss://your-broker:8083/mqtt"
                  value={customBroker}
                  onInput={(e) => setCustomBroker((e.target as HTMLInputElement).value)}
                />
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Room Name</label>
              <input
                type="text"
                className="form-control"
                value={room}
                onInput={(e) => setRoom((e.target as HTMLInputElement).value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Shared Secret</label>
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  value={secret}
                  onInput={(e) => setSecret((e.target as HTMLInputElement).value)}
                />
                <button className="btn btn-outline-secondary" onClick={handleGenerateKey}>
                  <i className="bi bi-arrow-repeat"></i> Generate
                </button>
              </div>
              {secret === DEFAULT_CONFIG.secret && (
                <small className="form-text text-warning">
                  <i className="bi bi-exclamation-triangle"></i> Using default key
                </small>
              )}
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={handleApply}>
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}


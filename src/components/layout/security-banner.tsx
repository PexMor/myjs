import { useState, useEffect } from 'preact/hooks'
import { useConfigStore } from '../../stores/use-config-store'

interface Props {
  onChangeKey: () => void
}

export function SecurityBanner({ onChangeKey }: Props) {
  const { isDefaultKey, config } = useConfigStore()
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    // Check if already acknowledged
    const key = `security-ack-${config.room}`
    const ack = localStorage.getItem(key)
    if (ack === 'true') {
      setDismissed(true)
    } else {
      setDismissed(false)
    }
  }, [config.room])

  const handleDismiss = () => {
    const key = `security-ack-${config.room}`
    localStorage.setItem(key, 'true')
    setDismissed(true)
  }

  if (!isDefaultKey() || dismissed) {
    return null
  }

  return (
    <div className="alert alert-warning alert-dismissible security-banner mb-0" role="alert">
      <i className="bi bi-exclamation-triangle-fill me-2"></i>
      <strong>Using default encryption key.</strong> Your data is NOT private. Anyone with access
      to this app can read your data.
      <div className="mt-2">
        <button className="btn btn-sm btn-warning me-2" onClick={onChangeKey}>
          <i className="bi bi-key"></i> Change Key
        </button>
        <button className="btn btn-sm btn-outline-warning" onClick={handleDismiss}>
          I Understand
        </button>
      </div>
    </div>
  )
}


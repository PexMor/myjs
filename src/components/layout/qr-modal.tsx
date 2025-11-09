import { useEffect, useRef, useState } from 'preact/hooks'
import QRCode from 'qrcode'
import { useConfigStore } from '../../stores/use-config-store'
import { generateShareUrl } from '../../utils/qr'

interface Props {
  onClose: () => void
}

export function QrModal({ onClose }: Props) {
  const { config, isDefaultKey } = useConfigStore()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [shareUrl, setShareUrl] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const url = generateShareUrl({
      v: 1,
      broker: config.broker,
      room: config.room,
      secret: config.secret
    })
    setShareUrl(url)

    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, url, {
        width: 300,
        margin: 2,
        errorCorrectionLevel: 'M'
      })
    }
  }, [config])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      alert('Failed to copy URL')
    }
  }

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className="bi bi-qr-code me-2"></i>Share Room
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body text-center">
            <canvas ref={canvasRef} className="qr-modal-canvas mb-3"></canvas>

            <div className="alert alert-warning small text-start">
              <i className="bi bi-exclamation-triangle me-2"></i>
              This QR code contains your encryption key. Share only with trusted collaborators.
              {isDefaultKey() && (
                <div className="mt-2">
                  <strong>Warning:</strong> You are using the default key. Anyone with this app can
                  read your data.
                </div>
              )}
            </div>

            <div className="mb-2">
              <label className="form-label small">Shareable URL:</label>
              <textarea
                className="form-control"
                rows={3}
                value={shareUrl}
                readOnly
                onClick={(e) => (e.target as HTMLTextAreaElement).select()}
              />
            </div>

            <button className="btn btn-primary" onClick={handleCopy}>
              <i className="bi bi-clipboard"></i> {copied ? 'Copied!' : 'Copy URL'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}


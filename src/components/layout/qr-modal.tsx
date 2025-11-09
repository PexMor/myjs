import { useEffect, useRef, useState } from 'preact/hooks'
import QRCode from 'qrcode'
import { useConfigStore } from '../../stores/use-config-store'
import { generateShareUrl, generateDataShareUrl } from '../../utils/qr'

interface Props {
  onClose: () => void
  mode?: 'room' | 'vcard' | 'ical'
  data?: string // serialized vCard or iCal text (for data modes)
  title?: string // optional title for data mode
}

export function QrModal({ onClose, mode = 'room', data, title }: Props) {
  const { config, isDefaultKey } = useConfigStore()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [shareUrl, setShareUrl] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const url = mode === 'room' 
      ? generateShareUrl({
          v: 1,
          broker: config.broker,
          room: config.room,
          secret: config.secret
        })
      : generateDataShareUrl(mode, data || '')
    
    setShareUrl(url)

    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, url, {
        width: 300,
        margin: 2,
        errorCorrectionLevel: 'M'
      })
    }
  }, [config, mode, data])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      alert('Failed to copy URL')
    }
  }

  const getModalTitle = () => {
    if (mode === 'room') return 'Share Room'
    if (mode === 'vcard') return title ? `Share Contact: ${title}` : 'Share Contact'
    if (mode === 'ical') return title ? `Share Event: ${title}` : 'Share Event'
    return 'Share'
  }

  const getModalDescription = () => {
    if (mode === 'room') return 'Scan this QR code to join the room:'
    if (mode === 'vcard') return 'Scan this QR code to import the contact:'
    if (mode === 'ical') return 'Scan this QR code to import the event:'
    return 'Scan this QR code:'
  }

  const showSecurityWarning = mode === 'room'

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className="bi bi-qr-code me-2"></i>{getModalTitle()}
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body text-center">
            <p className="mb-3">{getModalDescription()}</p>
            <canvas ref={canvasRef} className="qr-modal-canvas mb-3"></canvas>

            {showSecurityWarning && (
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
            )}

            {(mode === 'vcard' || mode === 'ical') && data && (
              <div className="alert alert-info small text-start mb-3">
                <strong>Data Preview:</strong>
                <pre className="mb-0 mt-2" style={{ maxHeight: '150px', overflow: 'auto', fontSize: '0.7rem' }}>
                  {data.substring(0, 300)}{data.length > 300 ? '...' : ''}
                </pre>
              </div>
            )}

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

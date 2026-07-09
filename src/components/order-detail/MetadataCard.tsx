import type { FC } from 'react'
import { useState } from 'react'

interface MetadataCardProps {
  snapToken: string | null
  onCopy: () => void
}

const MetadataCard: FC<MetadataCardProps> = ({ snapToken, onCopy }) => {
  const [icon, setIcon] = useState('content_copy')

  const handleCopy = async () => {
    if (!snapToken) return
    try {
      await navigator.clipboard.writeText(snapToken)
      setIcon('done')
      onCopy()
      setTimeout(() => setIcon('content_copy'), 2000)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="glass-card rounded-xl p-lg" style={{ transform: 'translateY(0px)', transition: 'transform 0.2s ease-out' }}>
      <div className="flex items-center gap-sm mb-md text-primary">
        <span className="material-symbols-outlined">data_object</span>
        <h4 className="font-label-md text-label-md uppercase font-bold tracking-widest">Metadata</h4>
      </div>
      <div className="space-y-md">
        <div>
          <label className="text-label-md text-on-surface-variant block mb-xs">Snap Token</label>
          <div className="bg-surface-container-high px-md py-sm rounded border border-outline-variant flex justify-between items-center group">
            <code className="text-code font-code text-on-surface-variant truncate mr-md">{snapToken || '-'}</code>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!snapToken}
              className="material-symbols-outlined text-md hover:text-primary transition-colors disabled:opacity-40"
            >
              {icon}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MetadataCard

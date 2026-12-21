import { Button } from './Button'
import { Modal } from './Modal'

interface ConfirmModalProps {
  isOpen: boolean
  text: string
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmModal({ isOpen, text, onConfirm, onClose }: ConfirmModalProps) {
  return (
    <Modal isOpen={isOpen} title="Potvrda" onClose={onClose}>
      <p className="text-sm text-slate-700">{text}</p>
      <div className="mt-5 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>
          Ne
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          Da
        </Button>
      </div>
    </Modal>
  )
}

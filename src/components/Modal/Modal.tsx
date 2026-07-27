import { ReactNode, useEffect } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose?: () => void;
  children: ReactNode;
  maxWidth?: string;
  zIndex?: number;
}

export function Modal({ isOpen, onClose, children, maxWidth = '400px', zIndex = 2000 }: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div data-ev-id="ev_64fe025f68"
    className="fixed inset-0 bg-black/50 flex items-center justify-center transition-opacity p-4"
    style={{ zIndex }}
    onClick={onClose}>

      <div data-ev-id="ev_e773923b60"
      className="bg-white rounded-xl w-full shadow-xl relative max-h-[85vh] flex flex-col"
      style={{ maxWidth }}
      onClick={(e) => e.stopPropagation()}>

        {/* Close button */}
        {onClose &&
        <button data-ev-id="ev_bf0df0a420"
        onClick={onClose}
        className="absolute top-3 left-3 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-700 transition-colors z-10"
        aria-label="סגור">

            <i data-ev-id="ev_81d5e32570" className="fa-solid fa-xmark" />
          </button>
        }
        
        {/* Scrollable content */}
        <div data-ev-id="ev_8ee1c31dea" className="p-6 max-md:p-5 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>);


}
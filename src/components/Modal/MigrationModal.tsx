import { Cloud, Upload, Trash2, Smartphone } from 'lucide-react';
import { Modal } from './Modal';

interface MigrationModalProps {
  isOpen: boolean;
  onMigrate: () => void;
  onStartFresh: () => void;
  messageCount: number;
  eventCount: number;
  priorityCount: number;
}

export function MigrationModal({
  isOpen,
  onMigrate,
  onStartFresh,
  messageCount,
  eventCount,
  priorityCount
}: MigrationModalProps) {
  const totalItems = messageCount + eventCount + priorityCount;

  return (
    <Modal isOpen={isOpen} onClose={() => {}} maxWidth="420px">
      <div data-ev-id="ev_9d59cc2251" className="p-6 text-center">
        {/* Icon */}
        <div data-ev-id="ev_21331da963" className="w-16 h-16 bg-gradient-to-br from-primary to-primary/70 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
          <Cloud className="w-8 h-8 text-white" />
        </div>

        {/* Title */}
        <h2 data-ev-id="ev_c8dcd72fee" className="text-xl font-bold text-gray-800 mb-2">
          מצאנו נתונים קיימים!
        </h2>

        {/* Description */}
        <p data-ev-id="ev_f867b174b2" className="text-gray-600 mb-4">
          יש לך שיחות ונתונים שנשמרו במכשיר הזה.
          <br data-ev-id="ev_759ed7667b" />
          האם להעלות אותם לענן כדי לסנכרן בין כל המכשירים?
        </p>

        {/* Stats */}
        <div data-ev-id="ev_709f3cdf20" className="bg-gray-50 rounded-xl p-4 mb-6">
          <div data-ev-id="ev_27e690444f" className="flex justify-center gap-6 text-sm">
            {messageCount > 0 &&
            <div data-ev-id="ev_f1974154c2" className="text-center">
                <div data-ev-id="ev_d5d590d939" className="text-2xl font-bold text-primary">{messageCount}</div>
                <div data-ev-id="ev_f5a2bcaaac" className="text-gray-500">הודעות</div>
              </div>
            }
            {eventCount > 0 &&
            <div data-ev-id="ev_48aa97d663" className="text-center">
                <div data-ev-id="ev_dd10657877" className="text-2xl font-bold text-primary">{eventCount}</div>
                <div data-ev-id="ev_2219f7d2e6" className="text-gray-500">אירועים</div>
              </div>
            }
            {priorityCount > 0 &&
            <div data-ev-id="ev_da91fab56c" className="text-center">
                <div data-ev-id="ev_3f28c54e5b" className="text-2xl font-bold text-primary">{priorityCount}</div>
                <div data-ev-id="ev_64829c3668" className="text-gray-500">משימות</div>
              </div>
            }
          </div>
        </div>

        {/* Sync illustration */}
        <div data-ev-id="ev_0d98293e75" className="flex items-center justify-center gap-2 text-gray-400 mb-6">
          <Smartphone className="w-5 h-5" />
          <div data-ev-id="ev_e35a4a4fdc" className="flex gap-1">
            <span data-ev-id="ev_2b435e495e" className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
            <span data-ev-id="ev_108ce0084b" className="w-1.5 h-1.5 bg-primary/70 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
            <span data-ev-id="ev_cc866aeea4" className="w-1.5 h-1.5 bg-primary/50 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
          </div>
          <Cloud className="w-5 h-5 text-primary" />
          <div data-ev-id="ev_cdd516a67b" className="flex gap-1">
            <span data-ev-id="ev_afa99906af" className="w-1.5 h-1.5 bg-primary/50 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
            <span data-ev-id="ev_f0d46d45b0" className="w-1.5 h-1.5 bg-primary/70 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
            <span data-ev-id="ev_1b539d5c44" className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
          </div>
          <Smartphone className="w-5 h-5" />
        </div>

        {/* Actions */}
        <div data-ev-id="ev_b96f90f741" className="flex flex-col gap-3">
          <button data-ev-id="ev_7749999330"
          onClick={onMigrate}
          className="flex items-center justify-center gap-2 w-full py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors shadow-md">

            <Upload className="w-5 h-5" />
            העלה לענן ({totalItems} פריטים)
          </button>
          
          <button data-ev-id="ev_d6a5bf9524"
          onClick={onStartFresh}
          className="flex items-center justify-center gap-2 w-full py-3 bg-gray-100 text-gray-600 rounded-xl font-medium hover:bg-gray-200 transition-colors">

            <Trash2 className="w-4 h-4" />
            התחל מחדש (מחק נתונים ישנים)
          </button>
        </div>

        {/* Note */}
        <p data-ev-id="ev_bd3c2a0ed5" className="text-xs text-gray-400 mt-4">
          לאחר ההעלאה, תוכל לראות את השיחות שלך בכל מכשיר מחובר
        </p>
      </div>
    </Modal>);

}
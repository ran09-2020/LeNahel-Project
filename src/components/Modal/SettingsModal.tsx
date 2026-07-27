import { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { GEMINI_MODELS } from '@/lib/constants';
import { useAuth } from '@/hooks/useAuth';
import type { MuteMode } from '@/hooks/useMentorNudge';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  selectedModel: string;
  onSave: (apiKey: string, model: string) => void;
  nudgeMuteMode?: MuteMode;
  onNudgeMuteModeChange?: (mode: MuteMode) => void;
}

export function SettingsModal({ isOpen, onClose, selectedModel, onSave, nudgeMuteMode = 'active', onNudgeMuteModeChange }: SettingsModalProps) {
  const [model, setModel] = useState(selectedModel);
  const [muteMode, setMuteMode] = useState<MuteMode>(nudgeMuteMode);
  const { user } = useAuth();

  useEffect(() => {
    setModel(selectedModel);
  }, [selectedModel]);

  useEffect(() => {
    setMuteMode(nudgeMuteMode);
  }, [nudgeMuteMode]);

  const handleSave = () => {
    onSave('', model); // API key no longer needed
    if (onNudgeMuteModeChange && muteMode !== nudgeMuteMode) {
      onNudgeMuteModeChange(muteMode);
    }
  };

  // Format date in Hebrew
  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('he-IL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const fullName = user?.user_metadata?.full_name || 'משתמש';
  const email = user?.email || '';
  const createdAt = user?.created_at;

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h2 data-ev-id="ev_5f1bf3f21e" className="text-primary text-xl font-bold mb-4">הגדרות</h2>
      
      {/* Profile Card */}
      <div data-ev-id="ev_27f1de12e5" className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-xl p-4 mb-5">
        <div data-ev-id="ev_212391fabc" className="flex items-center gap-3 mb-3">
          <div data-ev-id="ev_6ec826807d" className="w-12 h-12 bg-gradient-to-br from-primary to-primary/70 rounded-full flex items-center justify-center shadow-md">
            <i data-ev-id="ev_b1454afaba" className="fa-solid fa-user text-white text-xl" />
          </div>
          <div data-ev-id="ev_3348467807">
            <p data-ev-id="ev_c8a206920b" className="font-bold text-primary text-lg">{fullName}</p>
            <p data-ev-id="ev_6f6b13ed08" className="text-text-muted text-sm">מנהל/ת</p>
          </div>
        </div>
        
        <div data-ev-id="ev_9ce7c0a263" className="flex flex-col gap-2 text-sm">
          <div data-ev-id="ev_d7193a4f4e" className="flex items-center gap-2 text-text-main">
            <i data-ev-id="ev_129ec9eb8d" className="fa-solid fa-envelope w-4 text-primary/60" />
            <span data-ev-id="ev_5a67695930" dir="ltr">{email}</span>
          </div>
          {createdAt &&
          <div data-ev-id="ev_39e8b318a0" className="flex items-center gap-2 text-text-muted">
              <i data-ev-id="ev_db9b7f147b" className="fa-solid fa-calendar w-4 text-primary/60" />
              <span data-ev-id="ev_0d7bf956d6">הצטרפות: {formatDate(createdAt)}</span>
            </div>
          }
        </div>
      </div>

      {/* AI Status - Connected */}
      <div data-ev-id="ev_98b34b97d8" className="bg-green-50 border border-green-200 rounded-lg p-3 mb-5 flex items-center gap-3">
        <i data-ev-id="ev_4a6f70f8d5" className="fa-solid fa-circle-check text-green-600 text-xl" />
        <div data-ev-id="ev_385893e988">
          <p data-ev-id="ev_0fc3650054" className="font-medium text-green-800 text-sm">מנוע AI מחובר</p>
        </div>
      </div>

      <p data-ev-id="ev_fdbe4fbb1c" className="font-bold mb-1 text-right">בחר/י מודל שפה:</p>
      <select data-ev-id="ev_963dad3dca"
      value={model}
      onChange={(e) => setModel(e.target.value)}
      className="w-full p-3 border border-gray-300 rounded-lg mb-5 text-base text-center font-sans">

        {GEMINI_MODELS.map((m) =>
        <option data-ev-id="ev_39d263b44f" key={m.value} value={m.value}>
            {m.label}
          </option>
        )}
      </select>
      
      {/* Nudge Settings */}
      <div data-ev-id="ev_4b91a84f5a" className="border-t border-gray-200 pt-4 mb-5">
        <p data-ev-id="ev_8092b9d7d5" className="font-bold mb-2 text-right flex items-center gap-2">
          <i data-ev-id="ev_f1d6b319ef" className="fa-solid fa-compass text-primary/60" />
          הכוונה מהמנטור
        </p>
        <div data-ev-id="ev_83e9e70658" className="flex flex-col gap-2">
          {[
          { value: 'active' as MuteMode, label: 'פעיל (ברירת מחדל)', icon: 'fa-compass' },
          { value: 'muted_today' as MuteMode, label: 'מושתק להיום', icon: 'fa-clock' },
          { value: 'muted_week' as MuteMode, label: 'מושתק לשבוע', icon: 'fa-calendar-week' },
          { value: 'disabled' as MuteMode, label: 'כבוי לגמרי', icon: 'fa-bell-slash' }].
          map((option) =>
          <label data-ev-id="ev_d7230fc0b0"
          key={option.value}
          className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
          muteMode === option.value ?
          'bg-primary/10 border border-primary/30' :
          'bg-gray-50 border border-transparent hover:bg-gray-100'}`
          }>

              <input data-ev-id="ev_5f4ae90bce"
            type="radio"
            name="muteMode"
            value={option.value}
            checked={muteMode === option.value}
            onChange={(e) => setMuteMode(e.target.value as MuteMode)}
            className="hidden" />

              <i data-ev-id="ev_906c870110" className={`fa-solid ${option.icon} text-sm ${
            muteMode === option.value ? 'text-primary' : 'text-gray-400'}`
            } />
              <span data-ev-id="ev_0ca0cfaf6c" className={`text-sm ${
            muteMode === option.value ? 'text-primary font-medium' : 'text-gray-600'}`
            }>
                {option.label}
              </span>
            </label>
          )}
        </div>
      </div>

      <button data-ev-id="ev_be32deb61a"
      onClick={handleSave}
      className="bg-primary text-white border-none px-5 py-3 w-full rounded-lg text-base cursor-pointer transition-colors hover:bg-secondary">

        שמור הגדרות
      </button>
    </Modal>);

}
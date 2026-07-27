import { useState, useMemo } from 'react';
import { Modal } from './Modal';

interface ManualEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  getUniqueTags: (field: 'eventType' | 'solutionType') => string[];
  onSave: (summary: string, eventType: string, solutionType: string) => void;
}

export function ManualEventModal({ isOpen, onClose, getUniqueTags, onSave }: ManualEventModalProps) {
  const [summary, setSummary] = useState('');
  const [eventType, setEventType] = useState('');
  const [solutionType, setSolutionType] = useState('');

  const eventTypes = useMemo(() => getUniqueTags('eventType'), [getUniqueTags]);
  const solutionTypes = useMemo(() => getUniqueTags('solutionType'), [getUniqueTags]);

  const handleSave = () => {
    if (!summary.trim()) {
      alert('אנא הזן סיכום לאירוע.');
      return;
    }
    onSave(summary.trim(), eventType.trim(), solutionType.trim());
    setSummary('');
    setEventType('');
    setSolutionType('');
  };

  const handleClose = () => {
    setSummary('');
    setEventType('');
    setSolutionType('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} maxWidth="500px" zIndex={4000}>
      <div data-ev-id="ev_81e13e7b8a" className="text-right">
        <h2 data-ev-id="ev_99116cfe87" className="text-primary text-xl font-bold mb-2">הוספת אירוע ידני</h2>
        <p data-ev-id="ev_5668e230bb" className="text-sm text-muted-foreground mb-4">
          תעד אירוע ללא עזרת המנטור. (אירוע זה לא יכיל היסטוריית שיחה לשחזור).
        </p>

        <label data-ev-id="ev_1bda0b127d" className="block font-bold mb-1">סיכום האירוע:</label>
        <textarea data-ev-id="ev_0e87e88a82"
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
        placeholder="מה קרה?"
        className="w-full h-24 p-2.5 rounded-lg border border-gray-300 mb-4 font-sans text-base resize-y" />


        <label data-ev-id="ev_3a588b69d7" className="block font-bold mb-1">סוג אירוע (תגית):</label>
        <input data-ev-id="ev_09cbb60d21"
        type="text"
        value={eventType}
        onChange={(e) => setEventType(e.target.value)}
        list="manualEventTypesList"
        placeholder="למשל: משמעת, מורים..."
        className="w-full p-2.5 rounded-lg border border-gray-300 mb-4 font-sans" />

        <datalist data-ev-id="ev_42b4044042" id="manualEventTypesList">
          {eventTypes.map((type) =>
          <option data-ev-id="ev_5926ab48d2" key={type} value={type} />
          )}
        </datalist>

        <label data-ev-id="ev_069b9db9ab" className="block font-bold mb-1">סוג פתרון (תגית):</label>
        <input data-ev-id="ev_ce37f05440"
        type="text"
        value={solutionType}
        onChange={(e) => setSolutionType(e.target.value)}
        list="manualSolutionTypesList"
        placeholder="למשל: פלסטר זמני..."
        className="w-full p-2.5 rounded-lg border border-gray-300 mb-5 font-sans" />

        <datalist data-ev-id="ev_655787c47f" id="manualSolutionTypesList">
          {solutionTypes.map((type) =>
          <option data-ev-id="ev_3216141e08" key={type} value={type} />
          )}
        </datalist>

        <div data-ev-id="ev_5f4d4f8ef8" className="flex gap-2.5 justify-end">
          <button data-ev-id="ev_0ee2786d1e"
          onClick={handleClose}
          className="px-4 py-2 bg-gray-200 border-none rounded-md cursor-pointer">

            ביטול
          </button>
          <button data-ev-id="ev_427d942dda"
          onClick={handleSave}
          className="px-4 py-2 bg-primary text-white border-none rounded-md cursor-pointer">

            שמור ביומן
          </button>
        </div>
      </div>
    </Modal>);

}
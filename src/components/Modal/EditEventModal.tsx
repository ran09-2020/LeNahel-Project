import { useState, useEffect, useMemo } from 'react';
import { Modal } from './Modal';
import type { JournalEvent } from '@/lib/types';

interface EditEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: JournalEvent | null;
  getUniqueTags: (field: 'eventType' | 'solutionType') => string[];
  onSave: (id: number, summary: string, eventType: string, solutionType: string) => void;
}

export function EditEventModal({ isOpen, onClose, event, getUniqueTags, onSave }: EditEventModalProps) {
  const [summary, setSummary] = useState('');
  const [eventType, setEventType] = useState('');
  const [solutionType, setSolutionType] = useState('');

  const eventTypes = useMemo(() => getUniqueTags('eventType'), [getUniqueTags]);
  const solutionTypes = useMemo(() => getUniqueTags('solutionType'), [getUniqueTags]);

  useEffect(() => {
    if (event) {
      setSummary(event.summary);
      setEventType(event.eventType || '');
      setSolutionType(event.solutionType || '');
    }
  }, [event]);

  const handleSave = () => {
    if (event) {
      onSave(event.id, summary.trim(), eventType.trim() || 'כללי', solutionType.trim() || 'כללי');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="500px" zIndex={4000}>
      <div data-ev-id="ev_73c015012f" className="text-right">
        <h2 data-ev-id="ev_c2e388c11a" className="text-primary text-xl font-bold mb-5">עריכת אירוע</h2>

        <label data-ev-id="ev_c780f998d9" className="block font-bold mb-1">סיכום האירוע:</label>
        <textarea data-ev-id="ev_3ada8744fe"
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
        className="w-full h-24 p-2.5 rounded-lg border border-gray-300 mb-4 font-sans text-base resize-y" />


        <label data-ev-id="ev_902ab70829" className="block font-bold mb-1">סוג אירוע (תגית):</label>
        <input data-ev-id="ev_5adffb942b"
        type="text"
        value={eventType}
        onChange={(e) => setEventType(e.target.value)}
        list="eventTypesList"
        className="w-full p-2.5 rounded-lg border border-gray-300 mb-4 font-sans" />

        <datalist data-ev-id="ev_3d400ccead" id="eventTypesList">
          {eventTypes.map((type) =>
          <option data-ev-id="ev_1ba3adfb9d" key={type} value={type} />
          )}
        </datalist>

        <label data-ev-id="ev_6dce7d1eb9" className="block font-bold mb-1">סוג פתרון (תגית):</label>
        <input data-ev-id="ev_c2a4153a8b"
        type="text"
        value={solutionType}
        onChange={(e) => setSolutionType(e.target.value)}
        list="solutionTypesList"
        className="w-full p-2.5 rounded-lg border border-gray-300 mb-5 font-sans" />

        <datalist data-ev-id="ev_c3de87aaf8" id="solutionTypesList">
          {solutionTypes.map((type) =>
          <option data-ev-id="ev_04020b9344" key={type} value={type} />
          )}
        </datalist>

        <div data-ev-id="ev_a7bc3bd1f6" className="flex gap-2.5 justify-end">
          <button data-ev-id="ev_338841fca2"
          onClick={onClose}
          className="px-4 py-2 bg-gray-200 border-none rounded-md cursor-pointer">

            ביטול
          </button>
          <button data-ev-id="ev_c0dccc21b1"
          onClick={handleSave}
          className="px-4 py-2 bg-primary text-white border-none rounded-md cursor-pointer">

            שמור שינויים
          </button>
        </div>
      </div>
    </Modal>);

}
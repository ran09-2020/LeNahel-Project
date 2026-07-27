import { useState } from 'react';
import { Modal } from './Modal';
import { SIMULATION_MODULES } from '@/lib/constants';
import { useGenderedText } from '@/hooks/useGenderedText';

const STATIONS_INFO = [
{ num: 1, name: 'לייצב ולהתחיל ללמוד', desc: 'להניח פלסטרים זמניים, לא לקבוע מסקנות חפוזות' },
{ num: 2, name: 'לתכנן תקופת למידה', desc: 'לקבוע ביומן זמן ללמידת שטח ולמידת תיאוריה' },
{ num: 3, name: 'ללמוד את בית הספר', desc: 'לקיים באופן קבוע שיחות, תצפיות, מסמכים' },
{ num: 4, name: 'לגבש תמונת מצב', desc: 'לחפש דפוסים חוזרים' },
{ num: 5, name: 'לקבוע סדרי עדיפויות', desc: 'להחליט מה באמת דחוף' },
{ num: 6, name: 'לגייס שותפים', desc: 'להבין מי איתך לדרך' },
{ num: 7, name: 'לתרגם לעשייה', desc: 'לעבור מלמידה לפעולה' }];


interface SimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartSimulation: (moduleName: keyof typeof SIMULATION_MODULES) => void;
  isSimulationEnabled?: (moduleKey: string) => boolean;
}

export function SimulatorModal({ isOpen, onClose, onStartSimulation, isSimulationEnabled = () => true }: SimulatorModalProps) {
  const { g } = useGenderedText();
  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="500px">
      <div data-ev-id="ev_a77b2b10d0" className="text-right max-h-[75vh] overflow-y-auto">
        <div data-ev-id="ev_b6170fa2c9" className="mb-5 pb-2.5 border-b border-gray-200 sticky top-0 bg-white">
          <h2 data-ev-id="ev_464d422172" className="text-primary text-xl font-bold m-0">
            <i data-ev-id="ev_640c5c493e" className="fa-solid fa-brain" style={{ color: '#8b5cf6' }} /> מרחב תירגול ולמידה
          </h2>
        </div>

        {/* Banner for new managers */}
        <div data-ev-id="ev_stations_banner" className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <p data-ev-id="ev_stations_text" className="text-orange-800 text-sm m-0">
            <i data-ev-id="ev_65e88be8b7" className="fa-solid fa-route ml-2" style={{ color: '#f97316' }} />
            <strong data-ev-id="ev_db3d236fd3">{g('חדש בתפקיד?', 'חדשה בתפקיד?')}</strong> {g('נסה', 'נסי')} את <strong data-ev-id="ev_5c3ff4875f">"תחנות בדרך"</strong> — מסלול למידה למנהלים בכניסה לתפקיד. {g('תמצא אותו', 'תמצאי אותו')} בתפריט הצד.
          </p>
        </div>

        <p data-ev-id="ev_a7bd7640cc" className="text-text-light text-sm mb-5">
          {g('כאן תוכל', 'כאן תוכלי')} לתרגל מתודולוגיות ניהול ב"תנאי מעבדה". המנטור {g('יציג לך', 'יציג לך')} תרחיש דמיוני {g('ויעביר אותך', 'ויעביר אותך')} תירגול מודרך מבלי להשפיע על היומן או על המשימות האמיתיות {g('שלך', 'שלך')}.
        </p>

        <div data-ev-id="ev_76b1450c30" className="flex flex-col gap-2.5">
          {Object.entries(SIMULATION_MODULES).filter(([key]) => isSimulationEnabled(key)).map(([key, module]) =>
          <button data-ev-id="ev_8cd25f98b1"
          key={key}
          onClick={() => onStartSimulation(key as keyof typeof SIMULATION_MODULES)}
          className="p-4 bg-muted border border-border rounded-lg text-right cursor-pointer transition-colors hover:bg-gray-200">

              <strong data-ev-id="ev_98e176c39d">
                <i data-ev-id="ev_fd87e72e76" className={`fa-solid ${module.icon}`} style={{ color: module.iconColor, width: '25px' }} />{' '}
                {module.name}
              </strong>
              <br data-ev-id="ev_b782a4118b" />
              <span data-ev-id="ev_65f1aec84d" className="text-sm text-muted-foreground">{module.description}</span>
            </button>
          )}

          {/* 7 Stations Section */}
          <StationsSection />
        </div>
      </div>
    </Modal>);

}

function StationsSection() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div data-ev-id="ev_f41468393f" className="border border-border rounded-lg overflow-hidden">
      <button data-ev-id="ev_754f89857c"
      onClick={() => setIsOpen(!isOpen)}
      className="w-full p-4 bg-muted text-right cursor-pointer transition-colors hover:bg-gray-200 flex justify-between items-center">

        <strong data-ev-id="ev_f886376ab9">
          <i data-ev-id="ev_0269216568" className="fa-solid fa-route" style={{ color: '#0891b2', width: '25px' }} />{' '}
          7 התחנות למנהל חדש
        </strong>
        <i data-ev-id="ev_aee6a01693" className={`fa-solid fa-chevron-down transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {isOpen &&
      <div data-ev-id="ev_f4caf4edc9" className="p-4 pt-0 flex flex-col gap-2">
          <p data-ev-id="ev_38c44f5d20" className="text-sm text-muted-foreground mb-2">מסלול הכניסה לתפקיד ע"פ ד"ר זיו גלעד</p>
          {STATIONS_INFO.map((station) =>
        <div data-ev-id="ev_679d0da761" key={station.num} className="flex gap-3 items-start py-2 border-b border-gray-100 last:border-0">
              <span data-ev-id="ev_8903c9b99b" className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center flex-shrink-0">
                {station.num}
              </span>
              <div data-ev-id="ev_040661768d">
                <strong data-ev-id="ev_447cca18fc" className="text-sm text-primary">{station.name}</strong>
                <p data-ev-id="ev_7fa36c6422" className="text-xs text-muted-foreground m-0">{station.desc}</p>
              </div>
            </div>
        )}
        </div>
      }
    </div>);

}
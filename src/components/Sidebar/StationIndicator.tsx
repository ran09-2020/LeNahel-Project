import type { Station } from '@/lib/types';

interface StationIndicatorProps {
  station: Station;
}

export function StationIndicator({ station }: StationIndicatorProps) {
  return (
    <div data-ev-id="ev_79d5904676" className="flex items-center gap-3 bg-bot-msg p-3 rounded-lg">
      <span data-ev-id="ev_d9b4a27ea3" className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">
        {station.num}
      </span>
      <span data-ev-id="ev_56c0f526ee" className="font-semibold text-sm">{station.name}</span>
    </div>);

}
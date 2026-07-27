interface StressMeterProps {
  value: number;
  onChange: (value: number) => void;
}

export function StressMeter({ value, onChange }: StressMeterProps) {
  const labels = ['רגוע', 'עמוס', 'מוצף'];

  return (
    <div data-ev-id="ev_bf95285a1b" className="relative">
      <input data-ev-id="ev_31b3167363"
      type="range"
      min={1}
      max={3}
      value={value}
      onChange={(e) => onChange(parseInt(e.target.value, 10))}
      className="w-full h-2 rounded appearance-none cursor-pointer"
      style={{
        background: 'linear-gradient(to left, #27ae60, #f39c12, #e74c3c)'
      }} />

      <div data-ev-id="ev_b7534e2035" className="flex justify-between text-sm text-text-light mt-2">
        {labels.map((label, idx) =>
        <span data-ev-id="ev_ff3563682a"
        key={label}
        className={idx + 1 === value ? 'font-bold text-primary' : ''}>

            {label}
          </span>
        )}
      </div>
    </div>);

}
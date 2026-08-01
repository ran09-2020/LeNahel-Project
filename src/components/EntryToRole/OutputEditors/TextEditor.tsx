interface TextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minLength?: number;
  maxLength?: number;
}

export function TextEditor({
  value,
  onChange,
  placeholder = 'כתוב כאן...',
  minLength,
  maxLength
}: TextEditorProps) {
  const charCount = value.length;
  const hasMinLength = minLength && charCount < minLength;
  const hasMaxLength = maxLength && charCount > maxLength;

  return (
    <div data-ev-id="ev_47b372b865" className="flex flex-col gap-2">
      <textarea data-ev-id="ev_307a5d9937"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={6}
      className={`w-full px-4 py-3 rounded-xl resize-y focus:outline-none transition-all shadow-sm ${
      hasMaxLength ?
      'bg-red-50 border border-red-300 focus:bg-white focus:border-red-500 focus:shadow-md' :
      'bg-gray-50 border border-transparent focus:bg-white focus:border-primary/50 focus:shadow-md'}`
      } />

      
      {(minLength || maxLength) &&
      <div data-ev-id="ev_7ac814da75" className="flex justify-between text-sm">
          <div data-ev-id="ev_d5fd49d027">
            {hasMinLength &&
          <span data-ev-id="ev_212659e871" className="text-amber-600">מינימום {minLength} תווים</span>
          }
            {hasMaxLength &&
          <span data-ev-id="ev_08fd7cb820" className="text-destructive">מקסימום {maxLength} תווים</span>
          }
          </div>
          <span data-ev-id="ev_f2a1aaf100" className={`text-muted-foreground ${hasMaxLength ? 'text-destructive' : ''}`}>
            {charCount}
            {maxLength && `/${maxLength}`}
          </span>
        </div>
      }
    </div>);

}
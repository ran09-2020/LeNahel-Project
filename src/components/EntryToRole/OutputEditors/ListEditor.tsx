import { useState } from 'react';
import { Plus, X, GripVertical, Check } from 'lucide-react';

interface ListEditorProps {
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  minItems?: number;
  maxItems?: number;
  isChecklist?: boolean;
  checkedItems?: Set<number>;
  onToggleCheck?: (index: number) => void;
}

export function ListEditor({
  items,
  onChange,
  placeholder = 'הוסף פריט...',
  minItems,
  maxItems,
  isChecklist = false,
  checkedItems = new Set(),
  onToggleCheck
}: ListEditorProps) {
  const [newItem, setNewItem] = useState('');

  function addItem() {
    if (!newItem.trim()) return;
    if (maxItems && items.length >= maxItems) return;
    onChange([...items, newItem.trim()]);
    setNewItem('');
  }

  function removeItem(index: number) {
    const next = items.filter((_, i) => i !== index);
    onChange(next);
  }

  function updateItem(index: number, value: string) {
    const next = [...items];
    next[index] = value;
    onChange(next);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addItem();
    }
  }

  const canAdd = !maxItems || items.length < maxItems;

  return (
    <div data-ev-id="ev_a55a581ed9" className="flex flex-col gap-3">
      {/* Existing items */}
      <div data-ev-id="ev_86c75a7b7a" className="flex flex-col gap-2">
        {items.map((item, index) =>
        <div data-ev-id="ev_8abf8ff340"
        key={index}
        className="flex items-center gap-2 bg-muted/50 rounded-lg p-2 group">

            <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 cursor-grab" />
            
            {isChecklist &&
          <button data-ev-id="ev_7b60bb6617"
          onClick={() => onToggleCheck?.(index)}
          className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
          checkedItems.has(index) ?
          'bg-primary border-primary text-white' :
          'border-border hover:border-primary'}`
          }>

                {checkedItems.has(index) && <Check className="w-3 h-3" />}
              </button>
          }
            
            <input data-ev-id="ev_b8e1e239a5"
          type="text"
          value={item}
          onChange={(e) => updateItem(index, e.target.value)}
          className={`flex-1 bg-transparent border-none focus:outline-none focus:ring-0 ${
          isChecklist && checkedItems.has(index) ? 'line-through text-muted-foreground' : ''}`
          } />

            
            <button data-ev-id="ev_c633edc6fd"
          onClick={() => removeItem(index)}
          className="w-6 h-6 rounded hover:bg-destructive/10 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100">

              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Add new item */}
      {canAdd &&
      <div data-ev-id="ev_0e6cf3f1fe" className="flex items-center gap-2">
          <input data-ev-id="ev_73a26e1da0"
        type="text"
        value={newItem}
        onChange={(e) => setNewItem(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="flex-1 px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary/50 focus:shadow-md transition-all shadow-sm" />

          <button data-ev-id="ev_af57070ee9"
        onClick={addItem}
        disabled={!newItem.trim()}
        className="px-4 py-2 bg-primary text-primary-foreground rounded-xl shadow-md hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 transition-all">

            <Plus className="w-4 h-4" />
            <span data-ev-id="ev_ec29cf7cb8">הוסף</span>
          </button>
        </div>
      }

      {/* Min/Max indicators */}
      {(minItems || maxItems) &&
      <div data-ev-id="ev_86d08a1994" className="text-sm text-muted-foreground">
          {minItems && items.length < minItems &&
        <span data-ev-id="ev_f0b3b59b02" className="text-amber-600">נדרשים לפחות {minItems} פריטים</span>
        }
          {maxItems &&
        <span data-ev-id="ev_1f5b89f94d" className="mr-2">{items.length}/{maxItems}</span>
        }
        </div>
      }
    </div>);

}
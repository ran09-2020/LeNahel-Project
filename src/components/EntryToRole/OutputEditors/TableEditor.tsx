import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { OutputColumn } from '@/lib/stationOutputsConfig';

interface TableRow {
  [key: string]: string | boolean;
}

interface TableEditorProps {
  columns: OutputColumn[];
  rows: TableRow[];
  onChange: (rows: TableRow[]) => void;
  minItems?: number;
  maxItems?: number;
}

export function TableEditor({
  columns,
  rows,
  onChange,
  minItems,
  maxItems
}: TableEditorProps) {
  const [editingCell, setEditingCell] = useState<{row: number;col: string;} | null>(null);

  function addRow() {
    if (maxItems && rows.length >= maxItems) return;
    const newRow: TableRow = {};
    columns.forEach((col) => {
      if (col.type === 'checkbox') {
        newRow[col.key] = false;
      } else {
        newRow[col.key] = '';
      }
    });
    onChange([...rows, newRow]);
  }

  function removeRow(index: number) {
    const next = rows.filter((_, i) => i !== index);
    onChange(next);
  }

  function updateCell(rowIndex: number, colKey: string, value: string | boolean) {
    const next = [...rows];
    next[rowIndex] = { ...next[rowIndex], [colKey]: value };
    onChange(next);
  }

  const canAdd = !maxItems || rows.length < maxItems;

  return (
    <div data-ev-id="ev_baa2bc6a4f" className="flex flex-col gap-3">
      {/* Table */}
      <div data-ev-id="ev_15bdb529c6" className="overflow-x-auto border border-border rounded-lg">
        <table data-ev-id="ev_6d8a0f8415" className="w-full border-collapse firefox-compact-table">
          <thead data-ev-id="ev_5a88f79745">
            <tr data-ev-id="ev_a69a5324c1" className="bg-muted/50">
              {columns.map((col) =>
              <th data-ev-id="ev_ec79c6d8f9"
              key={col.key}
              className="px-3 py-2 text-right text-sm font-medium text-foreground border-b">

                  {col.label}
                  {col.required && <span data-ev-id="ev_5a9a46fe10" className="text-destructive mr-1">*</span>}
                </th>
              )}
              <th data-ev-id="ev_e86589d899" className="w-10 border-b" />
            </tr>
          </thead>
          <tbody data-ev-id="ev_e0b9f55ce6">
            {rows.length === 0 ?
            <tr data-ev-id="ev_3d2b19dfc0">
                <td data-ev-id="ev_e98a496e59"
              colSpan={columns.length + 1}
              className="px-3 py-8 text-center text-muted-foreground">

                  אין פריטים עדיין. לחץ "הוסף שורה" להתחלה.
                </td>
              </tr> :

            rows.map((row, rowIndex) =>
            <tr data-ev-id="ev_e5a206f306" key={rowIndex} className="border-b last:border-b-0 hover:bg-muted/30">
                  {columns.map((col) =>
              <td data-ev-id="ev_5517fe5f1d" key={col.key} className="px-2 py-1">
                      {col.type === 'checkbox' ?
                <div data-ev-id="ev_b42e38935c" className="flex justify-center">
                          <input data-ev-id="ev_7158657960"
                  type="checkbox"
                  checked={row[col.key] === true}
                  onChange={(e) => updateCell(rowIndex, col.key, e.target.checked)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary" />

                        </div> :
                col.type === 'select' && col.options ?
                <select data-ev-id="ev_3dc4c3e8df"
                value={String(row[col.key] || '')}
                onChange={(e) => updateCell(rowIndex, col.key, e.target.value)}
                className="w-full px-2 py-1 border border-transparent rounded hover:border-border focus:border-primary focus:outline-none bg-transparent">

                          <option data-ev-id="ev_725257c004" value="">בחר...</option>
                          {col.options.map((opt) =>
                  <option data-ev-id="ev_32bb497631" key={opt} value={opt}>
                              {opt}
                            </option>
                  )}
                        </select> :
                col.type === 'date' ?
                <input data-ev-id="ev_17f57262e3"
                type="date"
                value={String(row[col.key] || '')}
                onChange={(e) => updateCell(rowIndex, col.key, e.target.value)}
                className="w-full px-2 py-1 border border-transparent rounded hover:border-border focus:border-primary focus:outline-none bg-transparent" /> :


                <input data-ev-id="ev_305520fa4e"
                type="text"
                value={String(row[col.key] || '')}
                onChange={(e) => updateCell(rowIndex, col.key, e.target.value)}
                onFocus={() => setEditingCell({ row: rowIndex, col: col.key })}
                onBlur={() => setEditingCell(null)}
                className="w-full px-2 py-1 border border-transparent rounded hover:border-border focus:border-primary focus:outline-none bg-transparent"
                placeholder="..." />

                }
                    </td>
              )}
                  <td data-ev-id="ev_7842e42e54" className="px-1">
                    <button data-ev-id="ev_95ff8abcb0"
                onClick={() => removeRow(rowIndex)}
                className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">

                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
            )
            }
          </tbody>
        </table>
      </div>

      {/* Add row button */}
      {canAdd &&
      <button data-ev-id="ev_7d8f3c81b2"
      onClick={addRow}
      className="self-start px-4 py-2 border border-dashed border-border rounded-lg hover:border-primary hover:bg-primary/5 flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">

          <Plus className="w-4 h-4" />
          <span data-ev-id="ev_03b0c59c77">הוסף שורה</span>
        </button>
      }

      {/* Min/Max indicators */}
      {(minItems || maxItems) &&
      <div data-ev-id="ev_d1fe75607c" className="text-sm text-muted-foreground">
          {minItems && rows.length < minItems &&
        <span data-ev-id="ev_299d100466" className="text-amber-600">נדרשות לפחות {minItems} שורות</span>
        }
          {maxItems &&
        <span data-ev-id="ev_05a933240d" className="mr-2">{rows.length}/{maxItems}</span>
        }
        </div>
      }
    </div>);

}
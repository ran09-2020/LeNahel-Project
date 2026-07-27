import type { Task } from '@/lib/types';

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}

export function TaskList({ tasks, onToggle, onDelete }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <p data-ev-id="ev_97b45b9ed3" className="text-text-light italic text-right p-2">
        לחץ/י על ➕ כדי להוסיף משימה
      </p>);

  }

  return (
    <ul data-ev-id="ev_06802f2ca8" className="list-none">
      {tasks.map((task) =>
      <li data-ev-id="ev_9b41951d0a"
      key={task.id}
      className={`flex items-center gap-1 py-1.5 px-1 border-b border-gray-100 text-xs transition-colors hover:bg-muted group ${
      task.done ? 'opacity-60' : ''}`
      }>

          <button data-ev-id="ev_efbfbc5995"
        onClick={() => onToggle(task.id)}
        className={`text-base cursor-pointer transition-transform active:scale-90 ${
        task.done ? 'text-success' : 'text-secondary'}`
        }>

            <i data-ev-id="ev_3b54cfb2e2" className={`fa-solid ${task.done ? 'fa-square-check' : 'fa-square'}`} />
          </button>
          <div data-ev-id="ev_8ab16115e9" className="flex-1 cursor-pointer" onClick={() => onToggle(task.id)}>
            <div data-ev-id="ev_96cd9dd52b" className={task.done ? 'line-through text-text-light' : ''}>
              {task.text}
            </div>
            {task.date &&
          <div data-ev-id="ev_760e75033f" className="text-xs text-primary font-bold mt-0.5">
                <i data-ev-id="ev_4751c59035" className="fa-regular fa-calendar" /> {task.date}
              </div>
          }
          </div>
          <button data-ev-id="ev_365b53c955"
        onClick={() => onDelete(task.id)}
        className="text-danger opacity-0 group-hover:opacity-60 hover:opacity-100 transition-opacity p-1"
        title="מחק משימה">

            <i data-ev-id="ev_2d1a0d4807" className="fa-solid fa-trash" />
          </button>
        </li>
      )}
    </ul>);

}
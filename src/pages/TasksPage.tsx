import { useMemo, useState } from 'react';
import { EmailSummaryButton } from '../components/EmailSummaryButton';
import { Navbar } from '../components/Navbar';
import { TodoForm } from '../components/TodoForm';
import { TodoList } from '../components/TodoList';
import { filterTasks, getTaskStats, sortTasks } from '../features/tasks/taskHelpers';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import type { TaskFilter, TaskSortMode } from '../types/task.types';

const FILTER_OPTIONS: Array<{ value: TaskFilter; label: string }> = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'completed', label: 'Completadas' },
];

export function TasksPage() {
  const { user, logoutUser } = useAuth();
  const {
    tasks,
    loading,
    error,
    actionError,
    clearActionError,
    addTask,
    editTask,
    toggleTask,
    removeTask,
    reorderTasks,
  } = useTasks(user?.uid);

  const [filter, setFilter] = useState<TaskFilter>('all');
  const [sortMode, setSortMode] = useState<TaskSortMode>('manual');

  const stats = useMemo(() => getTaskStats(tasks), [tasks]);
  const visibleTasks = useMemo(
    () => sortTasks(filterTasks(tasks, filter), sortMode),
    [tasks, filter, sortMode],
  );

  if (!user) {
    return null;
  }

  return (
    <div className="app-shell">
      <Navbar user={user} onLogout={logoutUser} />

      <main className="page-container">
        <section className="dashboard-top">
          <div className="stats-grid" aria-label="Resumen de tareas">
            <article className="stat-card">
              <span className="stat-label">Total</span>
              <strong className="stat-value">{stats.total}</strong>
            </article>
            <article className="stat-card">
              <span className="stat-label">Pendientes</span>
              <strong className="stat-value stat-value--pending">{stats.pending}</strong>
            </article>
            <article className="stat-card">
              <span className="stat-label">Completadas</span>
              <strong className="stat-value stat-value--done">{stats.completed}</strong>
            </article>
          </div>

          <EmailSummaryButton userEmail={user.email} userName={user.displayName} tasks={tasks} />
        </section>

        {actionError && (
          <div className="alert alert-error alert-dismissible" role="alert">
            <span>{actionError}</span>
            <button
              type="button"
              className="btn-link"
              onClick={clearActionError}
              aria-label="Cerrar error"
            >
              Cerrar
            </button>
          </div>
        )}

        <section className="dashboard-grid">
          <div className="dashboard-sidebar">
            <TodoForm onSubmit={addTask} />
          </div>

          <div className="dashboard-content">
            <div className="list-header">
              <h2 className="section-title">Mis tareas</h2>
              <div className="list-controls">
                <div className="filter-tabs" role="tablist" aria-label="Filtrar tareas">
                  {FILTER_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      role="tab"
                      aria-selected={filter === option.value}
                      className={`filter-tab ${filter === option.value ? 'filter-tab--active' : ''}`}
                      onClick={() => setFilter(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <label className="sort-control">
                  <span>Ordenar:</span>
                  <select
                    value={sortMode}
                    onChange={(event) => {
                      const value = event.target.value;
                      if (value === 'manual' || value === 'priority' || value === 'dueDate') {
                        setSortMode(value);
                      }
                    }}
                    aria-label="Ordenar tareas"
                  >
                    <option value="manual">Manual</option>
                    <option value="priority">Prioridad</option>
                    <option value="dueDate">Vencimiento</option>
                  </select>
                </label>
              </div>
            </div>

            <TodoList
              tasks={visibleTasks}
              loading={loading}
              error={error}
              onToggle={toggleTask}
              onEdit={editTask}
              onDelete={removeTask}
              reorderable={filter === 'all' && sortMode === 'manual'}
              onReorder={reorderTasks}
            />
          </div>
        </section>
      </main>
    </div>
  );
}


import { useEffect, useMemo, useState } from 'react'
import './App.css'

type Priority = 'high' | 'medium' | 'low'

type Task = {
  id: string
  title: string
  date: string
  completed: boolean
  priority: Priority
}

const today = new Date()

const dateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

const todayKey = dateKey(today)
const storageKey = 'dayflow-tasks'

function rolloverTasks(tasks: Task[]): Task[] {
  const currentDate = dateKey(new Date())

  return tasks.map(task => {
    if (!task.completed && task.date < currentDate) {
      return { ...task, date: currentDate }
    }
    return task
  })
}

function loadTasks(): Task[] {
  try {
    const saved = localStorage.getItem(storageKey)
    const tasks: Task[] = saved ? JSON.parse(saved) : []

    return rolloverTasks(tasks).map(task => ({
      ...task,
      priority: task.priority || 'medium',
    }))
  } catch {
    return []
  }
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks)

  const [selectedDate, setSelectedDate] = useState(todayKey)
  const [month, setMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  )

  const [newTask, setNewTask] = useState('')
  const [newPriority, setNewPriority] = useState<Priority>('medium')

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editPriority, setEditPriority] = useState<Priority>('medium')

  const [activePage, setActivePage] = useState<'calendar' | 'tasks'>('calendar')
  const [searchTerm, setSearchTerm] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('all')

  // Save tasks
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(tasks))
  }, [tasks])

  // Automatic rollover when returning to the application
  useEffect(() => {
    const syncRollover = () => {
      setTasks(current => rolloverTasks(current))
    }

    window.addEventListener('focus', syncRollover)
    document.addEventListener('visibilitychange', syncRollover)

    return () => {
      window.removeEventListener('focus', syncRollover)
      document.removeEventListener('visibilitychange', syncRollover)
    }
  }, [])

  // Calendar calculations
  const selectedTasks = tasks.filter(task => task.date === selectedDate)

  const completedCount = selectedTasks.filter(task => task.completed).length
  const pendingCount = selectedTasks.length - completedCount

  const days = useMemo(() => {
    const firstDay = new Date(month.getFullYear(), month.getMonth(), 1)
    const startOffset = (firstDay.getDay() + 6) % 7

    const totalDays = new Date(
      month.getFullYear(),
      month.getMonth() + 1,
      0
    ).getDate()

    return [
      ...Array(startOffset).fill(null),
      ...Array.from({ length: totalDays }, (_, i) => i + 1),
    ]
  }, [month])

  const changeMonth = (direction: number) => {
    setMonth(current =>
      new Date(current.getFullYear(), current.getMonth() + direction, 1)
    )
  }

  // Add task
  const addTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTask.trim()) return

    setTasks(current => [
      ...current,
      {
        id: crypto.randomUUID(),
        title: newTask.trim(),
        date: selectedDate,
        completed: false,
        priority: newPriority,
      },
    ])

    setNewTask('')
    setNewPriority('medium')
  }

  // Complete or uncomplete task
  const toggleTask = (id: string) => {
    setTasks(current =>
      current.map(task =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    )
  }

  // Delete task
  const deleteTask = (id: string) => {
    setTasks(current => current.filter(task => task.id !== id))

    if (editingId === id) {
      setEditingId(null)
    }
  }

  // Edit task
  const startEditing = (task: Task) => {
    setEditingId(task.id)
    setEditTitle(task.title)
    setEditPriority(task.priority || 'medium')
  }

  const saveEdit = (id: string) => {
    if (!editTitle.trim()) return

    setTasks(current =>
      current.map(task =>
        task.id === id
          ? {
              ...task,
              title: editTitle.trim(),
              priority: editPriority,
            }
          : task
      )
    )

    setEditingId(null)
  }

  // Priority sorting
  const priorityOrder: Record<Priority, number> = {
    high: 1,
    medium: 2,
    low: 3,
  }

  const sortedTasks = [...selectedTasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return Number(a.completed) - Number(b.completed)
    }

    return priorityOrder[a.priority || 'medium'] -
      priorityOrder[b.priority || 'medium']
  })

  // All tasks dashboard
  const filteredTasks = tasks
    .filter(task =>
      task.title.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(task =>
      priorityFilter === 'all' ||
      (task.priority || 'medium') === priorityFilter
    )

  const pendingTasks = filteredTasks
    .filter(task => !task.completed)
    .sort((a, b) => {
      const priorityDifference =
        priorityOrder[a.priority || 'medium'] -
        priorityOrder[b.priority || 'medium']

      if (priorityDifference !== 0) return priorityDifference

      return a.date.localeCompare(b.date)
    })

  const completedTasks = filteredTasks
    .filter(task => task.completed)
    .sort((a, b) => b.date.localeCompare(a.date))

  const overallPending = tasks.filter(task => !task.completed).length

  const selected = new Date(`${selectedDate}T12:00:00`)

  const dateLabel = selected.toLocaleDateString('en', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <main className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">D</div>
          <span>DayFlow</span>
        </div>

        <div className="sidebar-section">
          <p className="section-label">WORKSPACE</p>

          <button
            className={`nav-item ${activePage === 'calendar' ? 'active' : ''}`}
            onClick={() => setActivePage('calendar')}
          >
            <span>▦</span> Calendar
          </button>

          <button
            className={`nav-item ${activePage === 'tasks' ? 'active' : ''}`}
            onClick={() => setActivePage('tasks')}
          >
            <span>✓</span> My tasks
            <span className="nav-count">{overallPending}</span>
          </button>
        </div>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">B</div>
            <div>
              <strong>My Planner</strong>
              <small>Personal workspace</small>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="main-content">

        <header className="topbar">
          <div>
            <span className="breadcrumb">
              Workspace / {activePage === 'calendar' ? 'Calendar' : 'My Tasks'}
            </span>

            <h1>
              {activePage === 'calendar' ? 'My Calendar' : 'My Tasks'}
            </h1>

            <p className="subtitle">
              {activePage === 'calendar'
                ? 'Plan your days. Get things done.'
                : 'Everything on your plate, all in one place.'}
            </p>
          </div>

          {activePage === 'calendar' && (
            <button
              className="today-button"
              onClick={() => {
                setSelectedDate(todayKey)
                setMonth(new Date(today.getFullYear(), today.getMonth(), 1))
              }}
            >
              Today
            </button>
          )}
        </header>

        {/* CALENDAR PAGE */}
        {activePage === 'calendar' && (
          <div className="content-grid">

            <section className="calendar-card">
              <div className="calendar-heading">
                <div>
                  <div className="calendar-date-controls">
                    <select
                      value={month.getMonth()}
                      onChange={e =>
                        setMonth(current =>
                          new Date(
                            current.getFullYear(),
                            Number(e.target.value),
                            1
                          )
                        )
                      }
                    >
                      {Array.from({ length: 12 }, (_, i) => (
                        <option key={i} value={i}>
                          {new Date(2000, i, 1).toLocaleDateString('en', {
                            month: 'long',
                          })}
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      min="1900"
                      max="2200"
                      value={month.getFullYear()}
                      onChange={e => {
                        if (e.target.value.length === 4) {
                          setMonth(current =>
                            new Date(
                              Number(e.target.value),
                              current.getMonth(),
                              1
                            )
                          )
                        }
                      }}
                    />
                  </div>

                  <p>Choose a day to view your tasks</p>
                </div>

                <div className="month-controls">
                  <button onClick={() => changeMonth(-1)}>‹</button>
                  <button onClick={() => changeMonth(1)}>›</button>
                </div>
              </div>

              <div className="calendar-grid">
                {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(day => (
                  <div className="weekday" key={day}>{day}</div>
                ))}

                {days.map((day, index) => {
                  if (!day) return <div key={`empty-${index}`} />

                  const key = dateKey(
                    new Date(month.getFullYear(), month.getMonth(), day)
                  )

                  const dayTasks = tasks.filter(task => task.date === key)
                  const done = dayTasks.filter(task => task.completed).length

                  const isSelected = key === selectedDate
                  const isToday = key === todayKey

                  return (
                    <button
                      key={key}
                      className={`day-cell ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
                      onClick={() => setSelectedDate(key)}
                    >
                      <span className="day-number">{day}</span>

                      {dayTasks.length > 0 && (
                        <span
                          className={`day-indicator ${
                            done === dayTasks.length ? 'all-done' : ''
                          }`}
                        >
                          {done}/{dayTasks.length}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="calendar-legend">
                <span><i className="legend-dot blue" /> Selected day</span>
                <span><i className="legend-dot green" /> All tasks completed</span>
              </div>
            </section>

            {/* DAILY TASKS */}
            <section className="tasks-card">
              <div className="tasks-heading">
                <div>
                  <span className="section-label">DAILY PLAN</span>

                  <h2>
                    {selectedDate === todayKey ? 'Today' : dateLabel}
                  </h2>

                  <p>
                    {selectedDate === todayKey
                      ? dateLabel
                      : 'Your scheduled tasks'}
                  </p>
                </div>

                <div className="task-total">{selectedTasks.length}</div>
              </div>

              <div className="progress-area">
                <div className="progress-label">
                  <span>Daily progress</span>
                  <strong>{completedCount}/{selectedTasks.length}</strong>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${
                        selectedTasks.length
                          ? completedCount / selectedTasks.length * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <div className="task-stats">
                  <span>{completedCount} completed</span>
                  <span>{pendingCount} remaining</span>
                </div>
              </div>

              <div className="task-list">
                {selectedTasks.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">✦</div>
                    <h3>Nothing on your list yet</h3>
                    <p>Add a task and make today count.</p>
                  </div>
                ) : (
                  sortedTasks.map(task => (
                    <div
                      className={`task-item ${task.completed ? 'completed' : ''}`}
                      key={task.id}
                    >
                      {editingId === task.id ? (
                        <div className="edit-task">
                          <input
                            value={editTitle}
                            onChange={e => setEditTitle(e.target.value)}
                            autoFocus
                          />

                          <select
                            value={editPriority}
                            onChange={e =>
                              setEditPriority(e.target.value as Priority)
                            }
                          >
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                          </select>

                          <button onClick={() => saveEdit(task.id)}>Save</button>
                          <button onClick={() => setEditingId(null)}>Cancel</button>
                        </div>
                      ) : (
                        <>
                          <label className="task-label">
                            <input
                              type="checkbox"
                              checked={task.completed}
                              onChange={() => toggleTask(task.id)}
                            />

                            <span className="custom-checkbox">
                              {task.completed ? '✓' : ''}
                            </span>

                            <span className="task-title">{task.title}</span>
                          </label>

                          <div className="task-actions">
                            <span className={`priority-badge ${task.priority || 'medium'}`}>
                              {(task.priority || 'medium').toUpperCase()}
                            </span>

                            {!task.completed && (
                              <button
                                className="edit-button"
                                onClick={() => startEditing(task)}
                                aria-label="Edit task"
                              >
                                ✎
                              </button>
                            )}

                            <button
                              className="delete-button"
                              onClick={() => deleteTask(task.id)}
                              aria-label="Delete task"
                            >
                              ×
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>

              <form className="add-task-form" onSubmit={addTask}>
                <span className="plus">+</span>

                <input
                  value={newTask}
                  onChange={e => setNewTask(e.target.value)}
                  placeholder="Add a task..."
                  aria-label="New task"
                />

                <select
                  value={newPriority}
                  onChange={e => setNewPriority(e.target.value as Priority)}
                  aria-label="Task priority"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>

                <button type="submit" disabled={!newTask.trim()}>
                  Add
                </button>
              </form>

              <p className="carry-note">
                ↗ Unfinished tasks automatically carry over to today.
              </p>
            </section>
          </div>
        )}

        {/* MY TASKS PAGE */}
        {activePage === 'tasks' && (
          <section className="all-tasks-page">

            <div className="all-tasks-heading">
              <div>
                <h2>My Tasks</h2>
                <p>Everything on your plate, all in one place.</p>
              </div>

              <div className="task-summary">
                <span>{pendingTasks.length} pending</span>
                <span>{completedTasks.length} completed</span>
              </div>
            </div>

            {/* SEARCH AND FILTER */}
            <div className="task-filters">
              <input
                type="search"
                placeholder="Search your tasks..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />

              <select
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)}
              >
                <option value="all">All priorities</option>
                <option value="high">High priority</option>
                <option value="medium">Medium priority</option>
                <option value="low">Low priority</option>
              </select>
            </div>

            {/* PENDING TASKS */}
            <div className="all-tasks-card">
              <h3>Pending tasks ({pendingTasks.length})</h3>

              {pendingTasks.length === 0 ? (
                <p className="no-tasks">No pending tasks found.</p>
              ) : (
                pendingTasks.map(task => (
                  <div className="all-task-row" key={task.id}>
                    {editingId === task.id ? (
                      <div className="edit-task">
                        <input
                          value={editTitle}
                          onChange={e => setEditTitle(e.target.value)}
                          autoFocus
                        />

                        <select
                          value={editPriority}
                          onChange={e =>
                            setEditPriority(e.target.value as Priority)
                          }
                        >
                          <option value="high">High</option>
                          <option value="medium">Medium</option>
                          <option value="low">Low</option>
                        </select>

                        <button onClick={() => saveEdit(task.id)}>Save</button>
                        <button onClick={() => setEditingId(null)}>Cancel</button>
                      </div>
                    ) : (
                      <>
                        <label className="task-label">
                          <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={() => toggleTask(task.id)}
                          />

                          <span className="custom-checkbox" />

                          <span className="task-title">{task.title}</span>
                        </label>

                        <div className="all-task-actions">
                          <span className={`priority-badge ${task.priority || 'medium'}`}>
                            {(task.priority || 'medium').toUpperCase()}
                          </span>

                          <span className="scheduled-date">{task.date}</span>

                          <button
                            className="edit-button"
                            onClick={() => startEditing(task)}
                            aria-label="Edit task"
                          >
                            ✎
                          </button>

                          <button
                            className="delete-button"
                            onClick={() => deleteTask(task.id)}
                            aria-label="Delete task"
                          >
                            ×
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* COMPLETED TASKS */}
            <div className="all-tasks-card completed-card">
              <h3>Completed tasks ({completedTasks.length})</h3>

              {completedTasks.length === 0 ? (
                <p className="no-tasks">
                  Your completed tasks will appear here.
                </p>
              ) : (
                completedTasks.map(task => (
                  <div
                    className="all-task-row completed"
                    key={task.id}
                  >
                    <label className="task-label">
                      <input
                        type="checkbox"
                        checked={true}
                        onChange={() => toggleTask(task.id)}
                      />

                      <span className="custom-checkbox">✓</span>

                      <span className="task-title">{task.title}</span>
                    </label>

                    <div className="all-task-actions">
                      <span className="scheduled-date">{task.date}</span>

                      <button
                        className="delete-button"
                        onClick={() => deleteTask(task.id)}
                        aria-label="Delete task"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        <footer className="footer">
          <span>DayFlow · Your personal space</span>
          <span>One day at a time.</span>
        </footer>

      </section>
    </main>
  )
}

export default App

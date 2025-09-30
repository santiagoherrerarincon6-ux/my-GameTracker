import React, { useEffect, useState } from 'react'

// =================== COMPONENTE PRINCIPAL ===================
export default function GameTrackerPage() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('gt_user')) || null
    } catch {
      return null
    }
  })

  function handleLogin(username, password) {
    const users = JSON.parse(localStorage.getItem('gt_users')) || []
    const found = users.find(u => u.name === username)

    if (!found) {
      alert('Usuario no registrado')
      return
    }
    if (found.password !== password) {
      alert('Contraseña incorrecta')
      return
    }

    setUser(found)
    localStorage.setItem('gt_user', JSON.stringify(found))
  }

  function handleRegister(username, password) {
    const users = JSON.parse(localStorage.getItem('gt_users')) || []
    if (users.find(u => u.name === username)) {
      alert('Ese usuario ya existe')
      return
    }
    const newUser = { name: username, password }
    users.push(newUser)
    localStorage.setItem('gt_users', JSON.stringify(users))
    alert('Usuario registrado, ahora inicia sesión')
  }

  function handleLogout() {
    setUser(null)
    localStorage.removeItem('gt_user')
  }

  if (!user) return <AuthScreen onLogin={handleLogin} onRegister={handleRegister} />

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="flex justify-between items-center p-4 bg-indigo-600 text-white shadow">
        <h1 className="font-bold text-2xl">🎮 GameTracker</h1>
        <div className="flex gap-2 items-center">
          <span className="text-sm">Hola, {user.name}</span>
          <button
            onClick={handleLogout}
            className="px-3 py-1 bg-red-500 hover:bg-red-600 rounded transition"
          >
            Salir
          </button>
        </div>
      </div>
      <AppCore />
    </div>
  )
}

// =================== PANTALLA DE LOGIN/REGISTRO ===================
function AuthScreen({ onLogin, onRegister }) {
  const [isRegister, setIsRegister] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  function submit(e) {
    e.preventDefault()
    if (isRegister) {
      onRegister(username, password)
    } else {
      onLogin(username, password)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 to-pink-100">
      <form onSubmit={submit} className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6 text-indigo-600">
          {isRegister ? 'Registrar usuario' : 'Iniciar sesión'}
        </h2>

        <label className="block text-sm font-medium text-gray-700 mb-1">Usuario</label>
        <input
          value={username}
          onChange={e => setUsername(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 mb-4"
        />

        <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 mb-6"
        />

        <button
          type="submit"
          className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition"
        >
          {isRegister ? 'Registrar' : 'Entrar'}
        </button>

        <p className="text-sm text-gray-500 text-center mt-4">
          {isRegister ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}{' '}
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="text-indigo-600 font-medium hover:underline"
          >
            {isRegister ? 'Inicia sesión' : 'Regístrate'}
          </button>
        </p>
      </form>
    </div>
  )
}

// =================== APP PRINCIPAL (JUEGOS) ===================
function AppCore() {
  const [games, setGames] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('gt_games')) || sampleGames()
    } catch {
      return sampleGames()
    }
  })
  const [query, setQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingGame, setEditingGame] = useState(null)

  useEffect(() => {
    localStorage.setItem('gt_games', JSON.stringify(games))
  }, [games])

  function addOrUpdateGame(game) {
    if (game.id) {
      setGames(games.map(g => (g.id === game.id ? game : g)))
    } else {
      game.id = Date.now().toString()
      setGames([game, ...games])
    }
    setShowForm(false)
    setEditingGame(null)
  }

  function removeGame(id) {
    if (!confirm('¿Eliminar este juego?')) return
    setGames(games.filter(g => g.id !== id))
  }

  function toggleComplete(id) {
    setGames(
      games.map(g => (g.id === id ? { ...g, completed: !g.completed } : g))
    )
  }

  function addReview(gameId, review) {
    setGames(
      games.map(g =>
        g.id === gameId ? { ...g, reviews: [review, ...(g.reviews || [])] } : g
      )
    )
  }

  const filtered = games.filter(g =>
    g.title.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="app-container">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-extrabold">📂 Mis juegos</h1>
        <div className="flex gap-3 items-center">
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Buscar juegos..."
            className="px-3 py-2 rounded-md border text-sm"
          />
          <button
            onClick={() => { setShowForm(true); setEditingGame(null) }}
            className="px-3 py-2 bg-indigo-600 text-white rounded-md shadow"
          >
            + Añadir juego
          </button>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 space-y-4">
          {filtered.map(game => (
            <TarjetaJuego
              key={game.id}
              game={game}
              onEdit={() => { setEditingGame(game); setShowForm(true) }}
              onDelete={() => removeGame(game.id)}
              onToggle={() => toggleComplete(game.id)}
            />
          ))}
          {filtered.length === 0 && (
            <div className="p-6 rounded-lg border-dashed border-2 border-gray-300/40 text-center">
              No se encontraron juegos.
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <div className="p-4 rounded-lg bg-white shadow">
            <h3 className="font-semibold">📊 Estadísticas</h3>
            <EstadisticasPersonal games={games} />
          </div>
        </aside>
      </main>

      {showForm && (
        <div className="fixed inset-0 flex items-start justify-center p-6 z-50">
          <div className="absolute inset-0 bg-black/30" onClick={() => { setShowForm(false); setEditingGame(null) }} />
          <div className="relative w-full max-w-2xl bg-white rounded-lg shadow-lg p-6">
            <FormularioJuego
              initial={editingGame}
              onCancel={() => { setShowForm(false); setEditingGame(null) }}
              onSave={addOrUpdateGame}
              onAddReview={addReview}
            />
          </div>
        </div>
      )}
    </div>
  )
}

// =================== COMPONENTES AUXILIARES ===================
function sampleGames() {
  return [
    { id: 'g1', title: 'Hollow Knight', hours: 32, rating: 5, completed: true, reviews: [] },
    { id: 'g2', title: 'Stardew Valley', hours: 120, rating: 4, completed: false, reviews: [] }
  ]
}

function TarjetaJuego({ game, onEdit, onDelete, onToggle }) {
  return (
    <div className="p-4 rounded-lg border bg-white shadow">
      <h4 className="font-semibold text-lg">{game.title}</h4>
      <p className="text-sm text-gray-500">{game.hours || 0} horas jugadas</p>
      <div className="mt-2 flex items-center gap-2">
        <Stars value={game.rating || 0} />
        <span className="text-xs px-2 py-1 rounded bg-green-600/20">
          {game.completed ? 'Completado' : 'En progreso'}
        </span>
      </div>
      <div className="mt-3 flex gap-2">
        <button onClick={onToggle} className="px-2 py-1 rounded border text-sm">Marcar</button>
        <button onClick={onEdit} className="px-2 py-1 rounded bg-yellow-500 text-sm">Editar</button>
        <button onClick={onDelete} className="px-2 py-1 rounded bg-red-600 text-sm text-white">Eliminar</button>
      </div>
      <div className="mt-3">
        <h5 className="text-sm font-medium">Reseñas</h5>
        <ListaReseñas reviews={game.reviews || []} />
      </div>
    </div>
  )
}

function Stars({ value=0, onChange }) {
  return (
    <div className="flex items-center">
      {[1,2,3,4,5].map(n=> (
        <button
          key={n}
          onClick={()=>onChange && onChange(n)}
          className={`text-sm ${n<=value? 'text-yellow-400':'text-gray-300'}`}
        >★</button>
      ))}
    </div>
  )
}

function ListaReseñas({ reviews=[] }) {
  if (!reviews || reviews.length===0) return <p className="text-sm text-gray-400">Sin reseñas aún.</p>
  return (
    <ul className="space-y-2 mt-2">
      {reviews.map(r=> (
        <li key={r.id} className="text-sm p-2 rounded bg-gray-50 border">
          <div className="flex items-center justify-between">
            <strong>{r.author}</strong>
            <span className="text-xs">{r.stars}★</span>
          </div>
          <p className="text-xs text-gray-600">{r.text}</p>
        </li>
      ))}
    </ul>
  )
}

function FormularioJuego({ initial=null, onCancel, onSave, onAddReview }) {
  const [title, setTitle] = useState(initial?.title||'')
  const [hours, setHours] = useState(initial?.hours||0)
  const [rating, setRating] = useState(initial?.rating||0)
  const [completed, setCompleted] = useState(initial?.completed||false)

  function submit(e) {
    e.preventDefault()
    const payload = {
      id: initial?.id,
      title: title || 'Untitled',
      hours: Number(hours) || 0,
      rating: Number(rating) || 0,
      completed,
      reviews: initial?.reviews || []
    }
    onSave(payload)
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <h3 className="text-lg font-semibold">{initial ? 'Editar juego' : 'Agregar juego'}</h3>

      <label className="block text-sm">Título</label>
      <input value={title} onChange={e=>setTitle(e.target.value)} className="w-full px-3 py-2 border rounded" />

      <label className="block text-sm">Horas jugadas</label>
      <input type="number" value={hours} onChange={e=>setHours(e.target.value)} className="w-full px-3 py-2 border rounded" />

      <div>
        <label className="block text-sm">Puntuación</label>
        <Stars value={rating} onChange={n=>setRating(n)} />
      </div>

      <label className="flex items-center gap-2">
        <input type="checkbox" checked={completed} onChange={e=>setCompleted(e.target.checked)} /> Completado
      </label>

      <div className="flex gap-2">
        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">Guardar</button>
        <AddReviewInline gameId={initial?.id} onAddReview={onAddReview} />
        <button type="button" onClick={onCancel} className="px-4 py-2 border rounded">Cancelar</button>
      </div>
    </form>
  )
}

function AddReviewInline({ gameId, onAddReview }) {
  const [open, setOpen] = useState(false)
  const [author, setAuthor] = useState('')
  const [text, setText] = useState('')
  const [stars, setStars] = useState(5)

  function submit(e) {
    e.preventDefault()
    if (!gameId) { alert('Guarda el juego antes de añadir reseñas.'); return }
    const rev = { id: Date.now().toString(), author: author || 'Anon', text, stars }
    onAddReview(gameId, rev)
    setAuthor(''); setText(''); setStars(5); setOpen(false)
  }

  if (!open) return <button onClick={()=>setOpen(true)} className="px-3 py-1 rounded border">+ Reseña</button>

  return (
    <form onSubmit={submit} className="flex gap-2 items-start w-full">
      <input value={author} onChange={e=>setAuthor(e.target.value)} placeholder="Autor" className="px-2 py-1 border rounded flex-1" />
      <input value={text} onChange={e=>setText(e.target.value)} placeholder="Comentario" className="px-2 py-1 border rounded flex-2" />
      <select value={stars} onChange={e=>setStars(Number(e.target.value))} className="px-2 py-1 border rounded">
        {[5,4,3,2,1].map(n=> <option key={n} value={n}>{n}★</option>)}
      </select>
      <button className="px-3 py-1 bg-green-600 text-white rounded">Añadir</button>
    </form>
  )
}

function EstadisticasPersonal({ games }) {
  const total = games.length
  const totalHours = games.reduce((s,g)=>s+(Number(g.hours)||0),0)
  const completed = games.filter(g=>g.completed).length
  const avgRating = (games.reduce((s,g)=>s+(Number(g.rating)||0),0) / (games.length||1)).toFixed(2)

  return (
    <div className="text-sm space-y-2">
      <div>Total juegos: <strong>{total}</strong></div>
      <div>Horas totales: <strong>{totalHours} h</strong></div>
      <div>Completados: <strong>{completed}</strong></div>
      <div>Puntuación promedio: <strong>{isNaN(avgRating)? '0': avgRating}</strong></div>
    </div>
  )
}

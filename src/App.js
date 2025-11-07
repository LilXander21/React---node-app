import { useState } from 'react';
import './App.css';

// ========== SIMULACIÓN DE API (Backend) ==========
// En la vida real esto estaría en un servidor Node.js separado
const API = {
  tareas: [
    { id: 1, titulo: 'Comprar leche', completada: false, fecha: '2025-11-06' },
    { id: 2, titulo: 'Llamar al cliente', completada: true, fecha: '2025-11-05' },
    { id: 3, titulo: 'Revisar emails', completada: false, fecha: '2025-11-06' }
  ],
  
  usuarios: [
    { id: 1, email: 'pedro@mail.com', password: '123456', nombre: 'Pedro' },
    { id: 2, email: 'maria@mail.com', password: '123456', nombre: 'María' }
  ],

  // Simular delay de red
  delay: () => new Promise(resolve => setTimeout(resolve, 500)),

  // POST /api/login
  login: async (email, password) => {
    await API.delay();
    const usuario = API.usuarios.find(u => u.email === email && u.password === password);
    if (usuario) {
      return { 
        success: true, 
        usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email }
      };
    }
    return { success: false, mensaje: 'Credenciales inválidas' };
  },

  // GET /api/tareas
  getTareas: async () => {
    await API.delay();
    return [...API.tareas];
  },

  // POST /api/tareas
  crearTarea: async (titulo) => {
    await API.delay();
    const nuevaTarea = {
      id: Math.max(...API.tareas.map(t => t.id), 0) + 1,
      titulo,
      completada: false,
      fecha: new Date().toISOString().split('T')[0]
    };
    API.tareas.push(nuevaTarea);
    return nuevaTarea;
  },

  // PUT /api/tareas/:id
  actualizarTarea: async (id, datos) => {
    await API.delay();
    const index = API.tareas.findIndex(t => t.id === id);
    if (index !== -1) {
      API.tareas[index] = { ...API.tareas[index], ...datos };
      return API.tareas[index];
    }
    return null;
  },

  // DELETE /api/tareas/:id
  eliminarTarea: async (id) => {
    await API.delay();
    const index = API.tareas.findIndex(t => t.id === id);
    if (index !== -1) {
      API.tareas.splice(index, 1);
      return { mensaje: 'Tarea eliminada' };
    }
    return null;
  },

  // GET /api/estadisticas
  getEstadisticas: async () => {
    await API.delay();
    const total = API.tareas.length;
    const completadas = API.tareas.filter(t => t.completada).length;
    const pendientes = total - completadas;
    return { total, completadas, pendientes };
  }
};

// ========== FRONTEND (React) ==========
function App() {
  const [tareas, setTareas] = useState([]);
  const [nuevaTarea, setNuevaTarea] = useState('');
  const [usuario, setUsuario] = useState(null);
  const [estadisticas, setEstadisticas] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Formulario de login
  const [email, setEmail] = useState('pedro@mail.com');
  const [password, setPassword] = useState('123456');
  const [errorLogin, setErrorLogin] = useState('');

  // LOGIN
  const iniciarSesion = async () => {
    setLoading(true);
    setErrorLogin('');
    
    const resultado = await API.login(email, password);
    
    if (resultado.success) {
      setUsuario(resultado.usuario);
      cargarTareas();
    } else {
      setErrorLogin(resultado.mensaje);
    }
    setLoading(false);
  };

  // CARGAR TAREAS
  const cargarTareas = async () => {
    setLoading(true);
    const data = await API.getTareas();
    setTareas(data);
    setLoading(false);
    cargarEstadisticas();
  };

  // CARGAR ESTADÍSTICAS
  const cargarEstadisticas = async () => {
    const stats = await API.getEstadisticas();
    setEstadisticas(stats);
  };

  // CREAR TAREA
  const agregarTarea = async () => {
    if (!nuevaTarea.trim()) return;
    
    setLoading(true);
    const tarea = await API.crearTarea(nuevaTarea);
    setTareas([...tareas, tarea]);
    setNuevaTarea('');
    setLoading(false);
    cargarEstadisticas();
  };

  // COMPLETAR TAREA
  const completarTarea = async (id) => {
    const tarea = tareas.find(t => t.id === id);
    setLoading(true);
    await API.actualizarTarea(id, { completada: !tarea.completada });
    setTareas(tareas.map(t => 
      t.id === id ? { ...t, completada: !t.completada } : t
    ));
    setLoading(false);
    cargarEstadisticas();
  };

  // ELIMINAR TAREA
  const eliminarTarea = async (id) => {
    setLoading(true);
    await API.eliminarTarea(id);
    setTareas(tareas.filter(t => t.id !== id));
    setLoading(false);
    cargarEstadisticas();
  };

  // CERRAR SESIÓN
  const cerrarSesion = () => {
    setUsuario(null);
    setTareas([]);
    setEstadisticas(null);
    setEmail('pedro@mail.com');
    setPassword('123456');
  };

  const handleKeyPress = (e, action) => {
    if (e.key === 'Enter') {
      action();
    }
  };

  // PANTALLA DE LOGIN
  if (!usuario) {
    return (
      <div className="login-container">
        <div className="login-card">
          <h1 className="login-title">🔐 Iniciar Sesión</h1>
          
          <div className="login-info">
            <p><strong>Usuarios de prueba:</strong></p>
            <p className="login-credentials">
              📧 pedro@mail.com / 🔑 123456<br/>
              📧 maria@mail.com / 🔑 123456
            </p>
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyPress={(e) => handleKeyPress(e, iniciarSesion)}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => handleKeyPress(e, iniciarSesion)}
              className="form-input"
            />
          </div>

          {errorLogin && (
            <div className="error-message">
              {errorLogin}
            </div>
          )}

          <button
            onClick={iniciarSesion}
            disabled={loading}
            className="btn-primary btn-full"
          >
            {loading ? 'Cargando...' : 'Entrar'}
          </button>
        </div>
      </div>
    );
  }

  // PANTALLA PRINCIPAL
  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div>
            <h1 className="header-title">📝 Mis Tareas</h1>
            <p className="header-subtitle">Hola, {usuario.nombre}</p>
          </div>
          <button onClick={cerrarSesion} className="btn-logout">
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="main-content">
        {estadisticas && (
          <div className="stats-grid">
            <div className="stat-card stat-blue">
              <p className="stat-number">{estadisticas.total}</p>
              <p className="stat-label">Total</p>
            </div>
            <div className="stat-card stat-green">
              <p className="stat-number">{estadisticas.completadas}</p>
              <p className="stat-label">Completadas</p>
            </div>
            <div className="stat-card stat-orange">
              <p className="stat-number">{estadisticas.pendientes}</p>
              <p className="stat-label">Pendientes</p>
            </div>
          </div>
        )}

        <div className="add-task-card">
          <div className="add-task-form">
            <input
              type="text"
              value={nuevaTarea}
              onChange={(e) => setNuevaTarea(e.target.value)}
              onKeyPress={(e) => handleKeyPress(e, agregarTarea)}
              placeholder="Nueva tarea..."
              className="task-input"
            />
            <button
              onClick={agregarTarea}
              disabled={loading}
              className="btn-add"
            >
              Agregar
            </button>
          </div>
        </div>

        <div className="tasks-card">
          {tareas.length === 0 ? (
            <div className="empty-state">
              No hay tareas. ¡Agrega una!
            </div>
          ) : (
            <ul className="tasks-list">
              {tareas.map(tarea => (
                <li key={tarea.id} className="task-item">
                  <div className="task-content">
                    <input
                      type="checkbox"
                      checked={tarea.completada}
                      onChange={() => completarTarea(tarea.id)}
                      className="task-checkbox"
                      disabled={loading}
                    />
                    <div className="task-info">
                      <p className={tarea.completada ? 'task-title completed' : 'task-title'}>
                        {tarea.titulo}
                      </p>
                      <p className="task-date">{tarea.fecha}</p>
                    </div>
                    <button
                      onClick={() => eliminarTarea(tarea.id)}
                      disabled={loading}
                      className="btn-delete"
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {loading && (
          <div className="loading-indicator">
            Procesando...
          </div>
        )}

        <div className="info-card">
          <h3> Simulación del funcionamiento de una API</h3>
          <p>Esta app simula una API real en producción:</p>
          <ul>
            <li>El backend estaría en un servidor Node.js separado</li>
            <li>Los datos se guardarían en una base de datos (PostgreSQL, MongoDB)</li>
            <li>Usarías fetch() real para hacer las peticiones HTTP</li>
            <li>Tendrías autenticación con JWT tokens</li>
            <li>Tendrías autoriazacion basada en roles</li>
          </ul>
        </div>
      </main>
    </div>
  );
}

export default App;
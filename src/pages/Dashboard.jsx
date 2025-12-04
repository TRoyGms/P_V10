import { useState, useEffect } from 'react';
// IMPORTS DE COMPONENTES
import Navbar from '../components/organisms/Navbar';
import StudentTable from '../components/organisms/StudentTable';
import SelectField from '../components/molecules/SelectField';
import StatsCard from '../components/molecules/StatsCard';
import Button from '../components/atoms/Button';
import Swal from 'sweetalert2';

// IMPORTS DE SERVICIOS (CONEXIÓN REAL)
import { getProgramas, getCuatrimestres, getGrupos } from '../services/academicService';
import { getAlumnosPorGrupo } from '../services/userService';
import { sincronizarGrupo, sincronizarUsuario } from '../services/syncService';

const Dashboard = () => {
  // --- ESTADOS ---
  const [listas, setListas] = useState({
    programas: [],
    cuatrimestres: [],
    grupos: []
  });

  const [selectedPrograma, setSelectedPrograma] = useState('');
  const [selectedCuatrimestre, setSelectedCuatrimestre] = useState('');
  const [selectedMateria, setSelectedMateria] = useState(''); // Esto es el Grupo ID

  // Listas filtradas para los dropdowns
  const [filteredCuatris, setFilteredCuatris] = useState([]);
  const [filteredGrupos, setFilteredGrupos] = useState([]);

  const [alumnos, setAlumnos] = useState([]);
  const [loading, setLoading] = useState(false);

  // --- 1. CARGA INICIAL (Programas, Cuatris y Grupos) ---
  useEffect(() => {
    const cargarDatosIniciales = async () => {
      try {
        // Hacemos las peticiones en paralelo
        const [progData, cuatriData, grupoData] = await Promise.all([
          getProgramas(),
          getCuatrimestres(),
          getGrupos()
        ]);

        setListas({
          programas: progData.map(p => ({ 
            id: p.ID, 
            label: p.nombre || p.Nombre || p.nombre_corto || "Sin Nombre"
          })),
          cuatrimestres: cuatriData, 
          grupos: Object.values(
            grupoData.reduce((acc, g) => {
              const name = g.nombre || g.Nombre || g.nombre_grupo;
              if (!acc[name]) acc[name] = g; // guarda solo el primero con ese nombre
              return acc;
            }, {})
          )
        });

      } catch (error) {
        console.error("Error cargando estructura académica:", error);
        Swal.fire('Error', 'No se pudo conectar con la API de Go', 'error');
      }
    };
    cargarDatosIniciales();
  }, []);

  // --- 2. FILTRADO: Cuando cambia Programa -> Actualizar Cuatrimestres ---
  useEffect(() => {
    if (selectedPrograma) {
      // Filtramos cuatrimestres que pertenezcan a este programa
      // NOTA: Revisa si tu API devuelve 'programa_estudio_id' o 'ProgramaEstudioID' (Go suele usar Mayúsculas)
      const filtrados = listas.cuatrimestres.filter(c => 
        c.ProgramaEstudioID === parseInt(selectedPrograma) || c.programa_estudio_id === parseInt(selectedPrograma)
      );
      
      setFilteredCuatris(filtrados.map(c => ({ 
        id: c.ID, 
        label: c.nombre || c.Nombre || "Cuatrimestre sin nombre" 
      })));
      setSelectedCuatrimestre(''); // Reset selección hija
      setFilteredGrupos([]);
    } else {
      setFilteredCuatris([]);
    }
  }, [selectedPrograma, listas.cuatrimestres]);

  // --- 3. FILTRADO: Cuando cambia Cuatrimestre -> Actualizar Grupos ---
  useEffect(() => {
    if (selectedCuatrimestre) {
        // Filtramos grupos que pertenezcan a una asignatura de este cuatrimestre
        // Esto puede requerir lógica extra si el Grupo no tiene el ID del cuatri directo.
        // Asumiremos por ahora que podemos filtrar o mostrar todos los grupos disponibles.
        // Si tu objeto 'Grupo' tiene 'CuatrimestreID', úsalo aquí:
        
        /* Lógica ideal si tienes el dato:
        const gruposDelCuatri = listas.grupos.filter(g => g.CuatrimestreID === parseInt(selectedCuatrimestre));
        */
       
        // Lógica simple (mostrar todos los grupos disponibles si no hay relación directa en el JSON):
        const gruposFormateados = listas.grupos.map(g => ({ 
          id: g.ID, 
          label: g.nombre || g.Nombre || g.nombre_grupo || "Grupo sin nombre"
        }));
        setFilteredGrupos(gruposFormateados);
        
        setSelectedMateria(''); // Reset selección hija
    } else {
        setFilteredGrupos([]);
    }
  }, [selectedCuatrimestre, listas.grupos]);

  // --- 4. BUSCAR ALUMNOS (CONEXIÓN REAL) ---
  const handleBuscarAlumnos = async () => {
    if (!selectedMateria) return Swal.fire('Selecciona un grupo');
    
    setLoading(true);
    try {
      const data = await getAlumnosPorGrupo(selectedMateria);
      
      // Mapeamos la respuesta de Go a lo que espera la tabla
      const alumnosFormateados = data.map(u => ({
      id: u.ID || u.id,
      matricula: u.Matricula || u.matricula || u.username || '',
      nombre:
        u.Nombre ||
        u.nombre ||
        u.first_name ||
        u.nombre_completo ||
        '',
      apellido:
        u.Apellido ||
        u.apellido ||
        u.last_name ||
        '',
      moodle_status: u.MoodleID || u.moodle_id ? 'synced' : 'pending'
    }));

      setAlumnos(alumnosFormateados);
      
      if(alumnosFormateados.length === 0) {
        Swal.fire('Info', 'Este grupo no tiene alumnos inscritos aún.', 'info');
      }

    } catch (error) {
      console.error(error);
      Swal.fire('Error', 'No se pudieron obtener los alumnos', 'error');
    } finally {
      setLoading(false);
    }
  };

  // --- 5. SINCRONIZACIÓN MASIVA (CONCURRENCIA) ---
  const handleSincronizarMasivo = async () => {
    const result = await Swal.fire({
      title: '¿Sincronización Masiva?',
      text: "Se enviará la petición al servidor Go para procesar con Hilos.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: 'var(--color-primary)',
      background: 'var(--color-bg-card)', 
      color: 'var(--color-text-main)'
    });

    if (result.isConfirmed) {
      try {
        // Llamada al endpoint de Go
        await sincronizarGrupo(selectedMateria);
        
        Swal.fire({ 
          title: '¡Proceso Iniciado!', 
          text: 'El servidor está trabajando en background. Actualiza la tabla en unos momentos.', 
          icon: 'success',
          background: 'var(--color-bg-card)',
          color: 'var(--color-text-main)'
        });
        
        // Opcional: Recargar la lista automáticamente
        handleBuscarAlumnos();

      } catch (error) {
        Swal.fire('Error', 'Falló la petición de sincronización', 'error');
      }
    }
  };

  // --- 6. SINCRONIZACIÓN INDIVIDUAL ---
  const handleSyncIndividual = async (id) => {
    try {
      await sincronizarUsuario(id);
      Swal.fire({
        title: 'Éxito', 
        text: 'Usuario enviado a la cola de sincronización', 
        icon: 'success',
        timer: 1500
      });
      // Actualizamos solo ese usuario en la tabla visualmente
      setAlumnos(prev => prev.map(a => a.id === id ? { ...a, moodle_status: 'synced' } : a));
    } catch (error) {
      Swal.fire('Error', 'No se pudo sincronizar el usuario', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-main)] transition-colors duration-300 pb-10">
      <Navbar />

      <main className="container mx-auto px-4 mt-8 max-w-7xl animate-fade-in">
        
        {/* TARJETAS DE RESUMEN */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatsCard title="Programas Activos" value={listas.programas.length} color="blue" />
          <StatsCard title="Alumnos en Lista" value={alumnos.length} color="purple" icon={<span>👨‍🎓</span>} />
          <StatsCard title="Conexión API" value="Lista" color="green" icon={<span>🟢</span>} />
        </div>

        {/* PANEL DE FILTROS */}
        <div className="bg-[var(--color-bg-card)] p-6 rounded-xl shadow-lg border border-[var(--color-border)] mb-8 transition-colors duration-300">
          <div className="flex justify-between items-center mb-6 border-b border-[var(--color-border)] pb-2">
             <h2 className="text-xl font-bold text-[var(--color-text-main)]">Panel de Control Académico</h2>
             <span className="text-xs text-[var(--color-text-secondary)] uppercase font-semibold tracking-wider">Filtros de Búsqueda</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <SelectField 
              label="Programa de Estudio" 
              name="programa"
              value={selectedPrograma} 
              onChange={(e) => setSelectedPrograma(e.target.value)} 
              options={listas.programas} 
              placeholder="Selecciona carrera..." 
            />
            <SelectField 
              label="Cuatrimestre" 
              name="cuatrimestre"
              value={selectedCuatrimestre} 
              onChange={(e) => setSelectedCuatrimestre(e.target.value)} 
              options={filteredCuatris} 
              disabled={!selectedPrograma} 
              placeholder="Elige cuatrimestre..." 
            />
            <SelectField 
              label="Grupo" 
              name="materia"
              value={selectedMateria} 
              onChange={(e) => setSelectedMateria(e.target.value)} 
              options={filteredGrupos} 
              disabled={!selectedCuatrimestre} 
              placeholder="Selecciona grupo..." 
            />
          </div>

          <div className="mt-6 flex flex-wrap gap-3 justify-end">
            <Button variant="secondary" onClick={() => { setAlumnos([]); setSelectedMateria(''); }}>Limpiar</Button>
            <Button onClick={handleBuscarAlumnos} isLoading={loading} disabled={!selectedMateria}>Consultar Alumnos</Button>
          </div>
        </div>

        {/* TABLA DE ALUMNOS */}
        {alumnos.length > 0 && (
            <div className="animate-fade-in">
                <div className="flex flex-wrap gap-4 mb-4 justify-between items-center bg-[var(--color-primary)]/10 p-4 rounded-lg border border-[var(--color-primary)]/20 shadow-sm">
                    <div className="flex items-center gap-2 text-[var(--color-primary)] font-medium">
                        <span className="text-xl">⚡</span>
                        <span>Acciones de Concurrencia:</span>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="secondary" onClick={() => Swal.fire('Info', 'Verificando...', 'info')}>Verificar</Button>
                        <Button variant="success" onClick={handleSincronizarMasivo}>🚀 Crear y Matricular Todo</Button>
                    </div>
                </div>
                <StudentTable students={alumnos} onSyncStudent={handleSyncIndividual} />
            </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
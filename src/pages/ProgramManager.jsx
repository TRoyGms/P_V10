import { useState, useEffect } from 'react';
import Navbar from '../components/organisms/Navbar';
import Button from '../components/atoms/Button';
import Swal from 'sweetalert2';

// Servicios
import { 
  getProgramas, 
  getCuatrimestres, 
  getAsignaturas, 
  getGrupos, 
  createPrograma, 
  createAsignatura,
  createGrupo 
} from '../services/academicService';

const ProgramManager = () => {
  const [viewLevel, setViewLevel] = useState('programs'); 
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [selectedQuarter, setSelectedQuarter] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [loading, setLoading] = useState(true);

  // Datos reales
  const [programs, setPrograms] = useState([]);
  const [allQuarters, setAllQuarters] = useState([]);
  const [currentSubjects, setCurrentSubjects] = useState([]);
  const [currentGroups, setCurrentGroups] = useState([]);

  // Carga inicial
  const cargarDatos = async () => {
    setLoading(true);
    try {
        const [progs, cuatris] = await Promise.all([getProgramas(), getCuatrimestres()]);
        
        setPrograms(progs.map(p => ({
            id: p.ID || p.id, 
            name: p.Nombre || p.nombre || p.NombreCorto,
            total_quarters: cuatris.filter(c => (c.ProgramaEstudioID || c.programa_estudio_id) === (p.ID || p.id)).length
        })));
        setAllQuarters(cuatris);
    } catch (error) {
        console.error("Error cargando datos:", error);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // Navegación
  const handleBack = () => {
    if (viewLevel === 'groups') setViewLevel('subjects');
    else if (viewLevel === 'subjects') setViewLevel('quarters');
    else if (viewLevel === 'quarters') setViewLevel('programs');
  };

  // --- 1. CREAR CARRERA ---
  const handleCreateProgram = async () => {
    const { value: formValues } = await Swal.fire({
      title: 'Nueva Carrera',
      html:
        '<div class="flex flex-col gap-3 text-left">' +
        '<label class="text-sm font-bold text-gray-600 dark:text-gray-300">Nombre <span class="text-red-500">*</span></label>' +
        '<input id="swal-input1" class="swal2-input m-0 w-full" placeholder="Ej: Ing. Software">' +
        '<label class="text-sm font-bold text-gray-600 dark:text-gray-300 mt-2">ID Externo <span class="text-red-500">*</span></label>' +
        '<input id="swal-input-id" class="swal2-input m-0 w-full" placeholder="Ej: SOF-2024">' +
        '<label class="text-sm font-bold text-gray-600 dark:text-gray-300 mt-2">Duración (Cuatris)</label>' +
        '<input id="swal-input2" class="swal2-input m-0 w-full" type="number" value="9">' +
        '</div>',
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: 'var(--color-primary)',
      background: 'var(--color-bg-card)',
      color: 'var(--color-text-main)',
      preConfirm: () => {
        const nombre = document.getElementById('swal-input1').value;
        const idExterno = document.getElementById('swal-input-id').value; 
        const cuatris = document.getElementById('swal-input2').value;
        if (!nombre || !idExterno) {
            Swal.showValidationMessage('Datos incompletos');
            return false;
        }
        return [nombre, idExterno, cuatris];
      }
    });

    if (formValues) {
        const [nombre, idExterno, cuatris] = formValues;
        Swal.fire({
            title: 'Procesando...',
            didOpen: () => Swal.showLoading(),
            background: 'var(--color-bg-card)',
            color: 'var(--color-text-main)'
        });
        try {
            await createPrograma(nombre, idExterno, cuatris || 9);
            Swal.fire({
                title: '¡Creado!', text: 'Carrera registrada.', icon: 'success',
                background: 'var(--color-bg-card)', color: 'var(--color-text-main)'
            });
            cargarDatos(); 
        } catch (error) {
            Swal.fire({
                title: 'Error', text: 'No se pudo crear la carrera.', icon: 'error',
                background: 'var(--color-bg-card)', color: 'var(--color-text-main)'
            });
        }
    }
  };

  // --- 2. CREAR MATERIA ---
  const handleCreateSubject = async () => {
    if (!selectedQuarter) return;

    const { value: formValues } = await Swal.fire({
      title: `Nueva Materia`,
      html:
        '<div class="flex flex-col gap-3 text-left">' +
        '<p class="text-xs text-gray-500 mb-2">Cuatrimestre: ' + (selectedQuarter.Nombre || selectedQuarter.nombre) + '</p>' +
        
        '<label class="text-sm font-bold text-gray-600 dark:text-gray-300">Nombre Corto <span class="text-red-500">*</span></label>' +
        '<input id="swal-sub-short" class="swal2-input m-0 w-full" placeholder="Ej: Mates I">' +
        
        '<label class="text-sm font-bold text-gray-600 dark:text-gray-300 mt-2">Nombre Completo <span class="text-red-500">*</span></label>' +
        '<input id="swal-sub-full" class="swal2-input m-0 w-full" placeholder="Ej: Matemáticas I">' +
        
        '<label class="text-sm font-bold text-gray-600 dark:text-gray-300 mt-2">ID Externo <span class="text-red-500">*</span></label>' +
        '<input id="swal-sub-id" class="swal2-input m-0 w-full" placeholder="Ej: MAT-101">' +
        '</div>',
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: 'var(--color-primary)',
      background: 'var(--color-bg-card)',
      color: 'var(--color-text-main)',
      preConfirm: () => {
        const corto = document.getElementById('swal-sub-short').value;
        const completo = document.getElementById('swal-sub-full').value;
        const idExt = document.getElementById('swal-sub-id').value;
        
        if (!corto || !completo || !idExt) {
          Swal.showValidationMessage('¡TODOS los campos son obligatorios!');
          return false;
        }
        return [corto, completo, idExt];
      }
    });

    if (formValues) {
        const [nombreCorto, nombreCompleto, idExterno] = formValues;
        const cuatrimestreID = selectedQuarter.ID || selectedQuarter.id;
        
        Swal.fire({
            title: 'Guardando...', didOpen: () => Swal.showLoading(),
            background: 'var(--color-bg-card)', color: 'var(--color-text-main)'
        });
        
        try {
            await createAsignatura(nombreCorto, nombreCompleto, idExterno, cuatrimestreID);
            Swal.fire({
                title: '¡Creada!', text: 'Materia agregada.', icon: 'success',
                background: 'var(--color-bg-card)', color: 'var(--color-text-main)'
            });
            handleSelectQuarter(selectedQuarter); 
        } catch (error) {
            const errorMsg = error.response?.data?.data || error.response?.data?.message || 'Error desconocido';
            Swal.fire({
                title: 'Error', text: `Fallo al crear: ${errorMsg}`, icon: 'error',
                background: 'var(--color-bg-card)', color: 'var(--color-text-main)'
            });
        }
    }
  };

  // --- 3. CREAR GRUPO ---
  const handleCreateGroup = async () => {
    if (!selectedSubject) return;

    const { value: nombreGrupo } = await Swal.fire({
      title: `Nuevo Grupo`,
      text: `Para: ${selectedSubject.Nombre || selectedSubject.nombre || selectedSubject.NombreCorto}`,
      input: 'text',
      inputLabel: 'Nombre del Grupo (Obligatorio)',
      inputPlaceholder: 'Ej: Grupo A',
      showCancelButton: true,
      confirmButtonText: 'Crear',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: 'var(--color-primary)',
      background: 'var(--color-bg-card)',
      color: 'var(--color-text-main)',
      inputValidator: (value) => {
        if (!value) return '¡Debes escribir un nombre!';
      }
    });

    if (nombreGrupo) {
        Swal.fire({
            title: 'Creando...', didOpen: () => Swal.showLoading(),
            background: 'var(--color-bg-card)', color: 'var(--color-text-main)'
        });
        try {
            const subjectID = selectedSubject.ID || selectedSubject.id;
            // Generamos ID externo para asegurar que no falle por falta de este campo
            const idExternoAuto = `GRP_${subjectID}_${Date.now()}`;
            
            await createGrupo(nombreGrupo, subjectID, idExternoAuto);
            
            Swal.fire({
                title: '¡Creado!', text: `Grupo "${nombreGrupo}" listo.`, icon: 'success',
                background: 'var(--color-bg-card)', color: 'var(--color-text-main)'
            });
            handleShowGroups(selectedSubject); 
        } catch (error) {
            console.error("Error creando grupo:", error);
            const errorMsg = error.response?.data?.data || error.message;
            Swal.fire({
                title: 'Error', text: `No se pudo crear: ${errorMsg}`, icon: 'error',
                background: 'var(--color-bg-card)', color: 'var(--color-text-main)'
            });
        }
    }
  };

  // --- Selectores y Vistas ---
  
  const handleSelectProgram = (prog) => {
    setSelectedProgram(prog);
    setViewLevel('quarters');
  };

  const handleSelectQuarter = async (cuatriObj) => {
    setSelectedQuarter(cuatriObj);
    setViewLevel('subjects');
    try {
        const asignaturas = await getAsignaturas();
        const idCuatri = cuatriObj.ID || cuatriObj.id;
        // Filtramos asegurando coincidencia de tipos (string vs number)
        const filtradas = asignaturas.filter(a => 
            (a.CuatrimestreID || a.cuatrimestre_id) == idCuatri
        );
        setCurrentSubjects(filtradas);
    } catch (error) {
        console.error(error);
    }
  };

  const handleShowGroups = async (subjectObj) => {
    setSelectedSubject(subjectObj);
    setViewLevel('groups');
    setCurrentGroups([]);

    try {
        const allGroups = await getGrupos();
        const subjID = subjectObj.ID || subjectObj.id;
        
        // Filtramos usando CourseID (Pascal) o course_id/asignatura_id
        const filtered = allGroups.filter(g => 
            (g.CourseID || g.course_id || g.asignatura_id || g.AsignaturaID) == subjID
        );
        setCurrentGroups(filtered);
    } catch (error) {
        console.error(error);
        Swal.fire({
            title: 'Error', text: 'Error al cargar grupos', icon: 'error',
            background: 'var(--color-bg-card)', color: 'var(--color-text-main)'
        });
    }
  };

  // --- RENDER ---

  const programQuarters = selectedProgram 
    ? allQuarters.filter(c => (c.ProgramaEstudioID || c.programa_estudio_id) == (selectedProgram.id))
    : [];

  return (
    <div className="min-h-screen bg-[var(--color-bg-main)] pb-10 transition-colors duration-300">
      <Navbar />
      
      <main className="container mx-auto px-4 mt-8 max-w-6xl animate-fade-in">
        
        {/* Header Dinámico */}
        <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-4">
                {viewLevel !== 'programs' && (
                    <Button variant="secondary" onClick={handleBack}>← Volver</Button>
                )}
                <h2 className="text-2xl font-bold text-[var(--color-text-main)]">
                    {viewLevel === 'programs' && 'Oferta Académica (Carreras)'}
                    {viewLevel === 'quarters' && `Plan: ${selectedProgram?.name}`}
                    {viewLevel === 'subjects' && `${selectedProgram?.name} - ${selectedQuarter?.Nombre || selectedQuarter?.nombre}`}
                    {viewLevel === 'groups' && `Grupos: ${selectedSubject?.Nombre || selectedSubject?.nombre || selectedSubject?.NombreCorto || selectedSubject?.nombre_completo || "Grupo sin nombre"}`}
                </h2>
            </div>
            
            {viewLevel === 'programs' && programs.length > 0 && (
                <Button onClick={handleCreateProgram}>+ Nueva Carrera</Button>
            )}
        </div>

        {/* VISTA 1: PROGRAMAS */}
        {viewLevel === 'programs' && (
          <div>
             {loading ? (
                 <div className="text-center py-10 text-[var(--color-text-secondary)]">Cargando carreras...</div>
             ) : programs.length === 0 ? (
                 <div className="flex flex-col items-center justify-center p-12 bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border)] shadow-sm text-center">
                     <div className="text-5xl mb-4 opacity-50">🎓</div>
                     <h3 className="text-xl font-bold text-[var(--color-text-main)] mb-2">No hay carreras</h3>
                     <p className="text-[var(--color-text-secondary)] mb-6">La base de datos está vacía.</p>
                     <Button onClick={handleCreateProgram} variant="primary">Crear Primer Carrera</Button>
                 </div>
             ) : (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {programs.map((prog) => (
                    <div key={prog.id} onClick={() => handleSelectProgram(prog)}
                        className="bg-[var(--color-bg-card)] p-6 rounded-xl shadow-lg border border-[var(--color-border)] cursor-pointer hover:border-[var(--color-primary)] hover:scale-105 transition-all group">
                        <div className="text-4xl mb-4 group-hover:animate-bounce">🎓</div>
                        <h3 className="text-xl font-bold text-[var(--color-text-main)] mb-2">{prog.name}</h3>
                        <p className="text-[var(--color-text-secondary)]">{prog.total_quarters} Cuatrimestres</p>
                        <div className="mt-4 text-[var(--color-primary)] text-sm font-bold">Ver Plan ➜</div>
                    </div>
                    ))}
                 </div>
             )}
          </div>
        )}

        {/* VISTA 2: CUATRIMESTRES */}
        {viewLevel === 'quarters' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {programQuarters.length === 0 && <p className="text-[var(--color-text-secondary)] col-span-4 text-center py-10">No hay cuatrimestres registrados.</p>}
            {programQuarters.map((cuatri) => (
              <button key={cuatri.ID || cuatri.id} onClick={() => handleSelectQuarter(cuatri)}
                className="bg-[var(--color-bg-card)] p-6 rounded-xl border border-[var(--color-border)] hover:bg-[var(--color-primary)] hover:text-white transition-all text-center shadow-sm group">
                <span className="block text-xl font-bold mb-1 text-[var(--color-text-main)] group-hover:text-white">{cuatri.Nombre || cuatri.nombre}</span>
                <span className="text-sm text-[var(--color-text-secondary)] group-hover:text-white/80">Ver Materias</span>
              </button>
            ))}
          </div>
        )}

        {/* VISTA 3: ASIGNATURAS */}
        {viewLevel === 'subjects' && (
          <div className="bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border)] overflow-hidden shadow-lg">
            <div className="p-6 border-b border-[var(--color-border)] flex justify-between items-center">
              <h3 className="font-bold text-lg text-[var(--color-text-main)]">Materias Habilitadas</h3>
              <Button onClick={handleCreateSubject}>+ Nueva Materia</Button>
            </div>
            
            <div className="divide-y divide-[var(--color-border)]">
              {currentSubjects.length === 0 && (
                <div className="p-8 text-center text-[var(--color-text-secondary)]">No hay materias registradas.</div>
              )}
              {currentSubjects.map((subject) => (
                <div key={subject.ID || subject.id} className="p-6 flex justify-between items-center hover:bg-[var(--color-bg-main)] transition-colors">
                  <div>
                    <h4 className="font-bold text-[var(--color-text-main)] text-lg">
                        {subject.Nombre || subject.nombre || subject.nombre_corto}
                    </h4>
                    <p className="text-sm text-[var(--color-text-secondary)]">
                        {subject.nombre_completo ? subject.nombre_completo : `ID: ${subject.ID || subject.id}`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => handleShowGroups(subject)}>Grupos</Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VISTA 4: GRUPOS */}
        {viewLevel === 'groups' && (
          <div className="bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border)] overflow-hidden shadow-lg">
            <div className="p-6 border-b border-[var(--color-border)] flex justify-between items-center">
              <h3 className="font-bold text-lg text-[var(--color-text-main)]">Grupos Activos</h3>
              <Button onClick={handleCreateGroup}>+ Nuevo Grupo</Button>
            </div>
            
            <div className="divide-y divide-[var(--color-border)]">
              {currentGroups.length === 0 && (
                <div className="p-8 text-center text-[var(--color-text-secondary)]">No hay grupos registrados.</div>
              )}
              {currentGroups.map((grupo) => (
                <div key={grupo.ID || grupo.id} className="p-6 flex justify-between items-center hover:bg-[var(--color-bg-main)] transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-200 p-3 rounded-full">👥</div>
                    <div>
                        <h4 className="font-bold text-[var(--color-text-main)] text-lg">{grupo.Nombre || grupo.nombre || grupo.nombre_grupo || "Grupo sin nombre"}</h4>
                        <p className="text-sm text-[var(--color-text-secondary)]">ID: {grupo.ID || grupo.id}</p>
                    </div>
                  </div>
                  <Button variant="secondary" onClick={() => Swal.fire({title: 'Info', text: `Capacidad: ${grupo.capacidad || grupo.Capacidad || '40'}`, icon: 'info', background: 'var(--color-bg-card)', color: 'var(--color-text-main)'})}>
                    Ver
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default ProgramManager;
import apiClient from './apiClient';

// --- CARRERAS ---

export const getProgramas = async () => {
  const response = await apiClient.get('/carrera');
  return response.data; 
};

export const createPrograma = async (nombre, idExterno, totalCuatrimestres) => {
  try {
    const response = await apiClient.post('/carrera', { 
        nombre: nombre,
        id_externo: idExterno,
        descripcion: "Creado desde Front"
    });
    
    const nuevaCarrera = response.data;
    const carreraID = nuevaCarrera.ID || nuevaCarrera.id;

    if (carreraID && totalCuatrimestres > 0) {
      const promesas = [];
      for (let i = 1; i <= totalCuatrimestres; i++) {
        promesas.push(
          apiClient.post('/cuatrimestre', {
            nombre: `Cuatrimestre ${i}`,
            programa_estudio_id: carreraID,
            id_externo: `${idExterno}_C${i}`,
            descripcion: "Generado automáticamente"
          })
        );
      }
      await Promise.all(promesas);
    }

    return nuevaCarrera;
  } catch (error) {
    throw error;
  }
};

// --- CUATRIMESTRES ---

export const getCuatrimestres = async () => {
  const response = await apiClient.get('/cuatrimestre');
  return response.data;
};

// --- ASIGNATURAS (MATERIAS) ---

export const getAsignaturas = async () => {
  const response = await apiClient.get('/asignatura');
  return response.data;
};

export const createAsignatura = async (nombreCorto, nombreCompleto, idExterno, cuatrimestreID) => {
  const response = await apiClient.post('/asignatura', {
    nombre_corto: nombreCorto,       // <--- Requerido por tu API
    nombre_completo: nombreCompleto, // <--- Requerido por tu API
    id_externo: idExterno,
    cuatrimestre_id: cuatrimestreID,
    descripcion: "Creada desde el Front"
  });
  return response.data;
};

// --- GRUPOS (COMPLETADO) ---

export const getGrupos = async () => {
  const response = await apiClient.get('/grupo');
  return response.data;
};

// [NUEVO] Función para crear grupo
export const createGrupo = async (nombre, asignaturaID, idExterno) => {
  // Ajusta los campos según tu API real. Asumo estructura similar a Asignatura.
  const response = await apiClient.post('/grupo', {
    nombre: nombre,
    asignatura_id: asignaturaID,
    id_externo: idExterno || `GRP_${Math.floor(Math.random() * 1000)}`, // Generamos uno si no se da
    capacidad: 30, // Default
    course_id: asignaturaID,
    descripcion: "Grupo creado desde Front"
  });
  return response.data;
};
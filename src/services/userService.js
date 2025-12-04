import apiClient from './apiClient';

// GET /usuario (Buscador existente)
export const buscarAlumno = async (termino) => {
  try {
    const response = await apiClient.get('/usuario');
    const usuarios = response.data;
    
    if (!termino) return [];

    return usuarios.filter(u => {
      // Buscamos en todas las variantes posibles por si la API cambia
      const nombre = u.nombre || u.Nombre || u.first_name || '';
      const matricula = u.matricula || u.Matricula || u.username || '';
      const rol = u.rol || u.Rol || '';

      return rol.toLowerCase() === "alumno" && 
             (nombre.toLowerCase().includes(termino.toLowerCase()) || 
              matricula.includes(termino));
    });
  } catch (error) {
    console.error("Error buscando alumnos:", error);
    return [];
  }
};

// GET /usuario/by_group/{grupoID}
export const getAlumnosPorGrupo = async (grupoID) => {
  const response = await apiClient.get(`/usuario/by_group/${grupoID}`);
  return response.data;
};

export const addMembersToGroup = async (grupoId, userIds) => {
  const cleanArray = userIds.map(id => Number(id));

  console.log("Enviando a API:", cleanArray);

  const res = await fetch(
    `${import.meta.env.VITE_API_URL}/grupo/add-members/${grupoId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(cleanArray),
    }
  );

  const raw = await res.text();

  console.log("Respuesta API:", raw);

  if (!res.ok) throw new Error(raw);

  return raw; // <-- devolvemos el texto tal cual
};


// [CORREGIDO] Genera ID_Moodle y envía los campos exactos (snake_case) que pide tu struct de Go
export const crearUsuario = async (usuarioData) => {
  const defaultRol = "Alumno"; // Go espera "Docente" o "Alumno" (Mayúscula inicial)
  
  // 1. Generar ID_Moodle único numérico (Timestamp corto + Random)
  const autoIDMoodle = parseInt(`${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 100)}`);

  // 2. Payload ajustado a los tags json:"..." de tu struct Go
  const payload = {
    username: usuarioData.matricula,   // json:"username"
    password: usuarioData.password,    // json:"password"
    first_name: usuarioData.nombre,    // json:"first_name"
    last_name: usuarioData.apellido,   // json:"last_name"
    email: usuarioData.email,          // json:"email"
    rol: defaultRol,                   // json:"rol"
    matricula: usuarioData.matricula,  // json:"matricula"
    id_moodle: autoIDMoodle,           // json:"id_moodle" (El campo que faltaba)
    
    grupos: usuarioData.groupId
      ? [{ id: parseInt(usuarioData.groupId) }]
      : [],

    // Campo extra por si acaso
    activo: true
  };

  // LOG PARA DEPURAR PAYLOAD
  console.log("🚀 Payload enviado a /usuario:", JSON.stringify(payload, null, 2));

  const response = await apiClient.post('/usuario', payload);
  return response.data;
};
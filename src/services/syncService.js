import apiClient from './apiClient';

// POST /usuario/sync/{id}
export const sincronizarUsuario = async (usuarioID) => {
  const response = await apiClient.post(`/usuario/sync/${usuarioID}`);
  return response.data;
};

// POST /grupo/sync/{id}
// Nota: Tu dashboard usa esto para "Crear y Matricular Todo"
export const sincronizarGrupo = async (grupoID) => {
    const response = await apiClient.post(`/grupo/sync/${grupoID}`);
    return response.data;
};

// Agrego estos por si los necesitas en el futuro según tu Swagger:
export const sincronizarCarrera = async (id) => {
    return apiClient.post(`/carrera/sync/${id}`);
};

export const sincronizarAsignatura = async (id) => {
    return apiClient.post(`/asignatura/sync/${id}`);
};
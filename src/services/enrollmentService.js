import apiClient from './apiClient';

export const matricularAlumnoEnBloque = async (alumnoID, materiasIDs) => {
    // materiasIDs debe ser un array de IDs de Asignaturas (no grupos, según tu Swagger)
    const promesas = materiasIDs.map(asignaturaID => {
        // Endpoint según tu imagen: /usuario/enrol/{usuarioID}/{asignaturaID}
        return apiClient.post(`/usuario/enrol/${alumnoID}/${asignaturaID}`)
            .then(res => ({ status: 'ok', id: asignaturaID }))
            .catch(err => ({ status: 'error', id: asignaturaID, error: err }));
    });

    const resultados = await Promise.all(promesas);
    
    return {
        exitosos: resultados.filter(r => r.status === 'ok'),
        fallidos: resultados.filter(r => r.status === 'error')
    };
};
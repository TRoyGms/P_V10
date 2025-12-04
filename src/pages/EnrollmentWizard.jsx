import { useState, useEffect } from "react";
import Navbar from "../components/organisms/Navbar";
import Button from "../components/atoms/Button";
import SelectField from "../components/molecules/SelectField";
import Input from "../components/atoms/Input";
import Swal from "sweetalert2";

// Servicios
import { 
  crearUsuario, 
  addMembersToGroup,
} from "../services/userService";
import {
  getProgramas,
  getCuatrimestres,
  getAsignaturas,
  getGrupos,
} from "../services/academicService";
import { matricularAlumnoEnBloque } from "../services/enrollmentService";

const EnrollmentWizard = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Datos maestros
  const [listas, setListas] = useState({
    programas: [],
    cuatris: [],
    materias: [],
    grupos: [],
  });

  // Datos del alumno
  const [newStudent, setNewStudent] = useState({
    nombre: "",
    apellido: "",
    email: "",
    matricula: "",
    password: "",
    idCreated: null,
  });

  // Datos académicos
  const [academicData, setAcademicData] = useState({
    programId: "",
    quarterId: "",
    groupId: "",
    subjects: [],
  });

  // Cargar catálogos
  useEffect(() => {
    const cargarCatalogos = async () => {
      try {
        const [progs, cuatris, asigs, grps] = await Promise.all([
          getProgramas(),
          getCuatrimestres(),
          getAsignaturas(),
          getGrupos(),
        ]);

        setListas({
          programas: progs.map((p) => ({
            id: Number(p.ID || p.id),
            label: p.Nombre || p.nombre,
          })),
          cuatris: cuatris.map((c) => ({
            id: Number(c.ID || c.id),
            label: c.Nombre || c.nombre,
            pid: Number(c.ProgramaEstudioID || c.programa_estudio_id),
          })),
          materias: asigs.map((m) => ({
            id: Number(m.ID || m.id),
            label:
              m.nombre_completo ||
              m.nombreCompleto ||
              m.NombreCompleto ||
              m.nombre_corto ||
              m.nombreCorto ||
              m.Nombre ||
              m.nombre ||
              "⚠️ MATERIA",
            cid: Number(m.CuatrimestreID || m.cuatrimestre_id),
          })),
          grupos: grps.map((g) => ({
            id: Number(g.ID || g.id),
            label: g.nombre || g.Nombre || "⚠️ GRUPO",
            cid: Number(g.CuatrimestreID || g.cuatrimestre_id),
          })),
        });
      } catch (error) {
        console.error("Error cargando catálogos", error);
      }
    };
    cargarCatalogos();
  }, []);

  // Autoseleccionar materias del cuatri
  useEffect(() => {
    if (academicData.quarterId) {
      const qId = Number(academicData.quarterId);

      const materiasDelCuatri = listas.materias
        .filter((m) => m.cid === qId)
        .map((m) => Number(m.id));

      setAcademicData((prev) => ({
        ...prev,
        subjects: materiasDelCuatri,
        groupId: "",
      }));
    }
  }, [academicData.quarterId, listas.materias]);

  // MANEJADOR PRINCIPAL
  const handleNext = async () => {
    // PASO 1: Crear usuario
    if (step === 1) {
      if (
        !newStudent.nombre ||
        !newStudent.apellido ||
        !newStudent.matricula ||
        !newStudent.password
      ) {
        return Swal.fire(
          "Faltan datos",
          "Todos los campos marcados con * son obligatorios.",
          "warning"
        );
      }

      if (newStudent.idCreated) {
        setStep(2);
        return;
      }

      setLoading(true);
      try {
        const emailFinal =
          newStudent.email ||
          `${newStudent.matricula.toLowerCase()}@platinum.edu`;

        const resp = await crearUsuario({
          nombre: newStudent.nombre,
          apellido: newStudent.apellido,
          email: emailFinal,
          matricula: newStudent.matricula,
          password: newStudent.password,
        });

        const createdId = Number(resp.ID || resp.id);
        if (!createdId) throw new Error("La API no devolvió un ID válido.");

        setNewStudent((prev) => ({
          ...prev,
          idCreated: createdId,
          email: emailFinal,
        }));

        Swal.fire({
          title: "¡Alumno Registrado!",
          text: `Usuario creado con ID: ${createdId}`,
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
        });

        setStep(2);
      } catch (error) {
        console.error(error);
        Swal.fire("Error al crear", "No se pudo crear el usuario.", "error");
      } finally {
        setLoading(false);
      }
      return;
    }

    // PASO 2: Validar carrera, cuatri y grupo
    if (step === 2) {
      if (
        !academicData.programId ||
        !academicData.quarterId ||
        !academicData.groupId
      ) {
        return Swal.fire(
          "Atención",
          "Selecciona Carrera, Cuatrimestre y Grupo.",
          "warning"
        );
      }
      setStep(3);
      return;
    }

    // PASO 3: Inscribir materias y unir grupo
    if (step === 3) {
      if (academicData.subjects.length === 0) {
        return Swal.fire(
          "Sin Materias",
          "Selecciona al menos una materia.",
          "warning"
        );
      }

      setLoading(true);
      try {
        // Inscribir materias
        const resultado = await matricularAlumnoEnBloque(
          Number(newStudent.idCreated),
          academicData.subjects.map(Number)
        );

        // UNIR AL GRUPO
        await addMembersToGroup(
        Number(academicData.groupId),
        [Number(newStudent.idCreated)]
        );

        Swal.fire({
          title: "Proceso completado",
          text: `Materias inscritas: ${resultado.exitosos.length}`,
          icon: "success",
        });

        // Reset
        setStep(1);
        setNewStudent({
          nombre: "",
          apellido: "",
          email: "",
          matricula: "",
          password: "",
          idCreated: null,
        });
        setAcademicData({
          programId: "",
          quarterId: "",
          groupId: "",
          subjects: [],
        });
      } catch (error) {
        console.error(error);
        Swal.fire(
          "Error",
          "Ocurrió un problema durante la inscripción.",
          "error"
        );
      } finally {
        setLoading(false);
      }
    }
  };

  // Filtros
  const cuatrisFiltrados = listas.cuatris.filter(
    (c) => c.pid === Number(academicData.programId)
  );

  const gruposFiltrados = academicData.quarterId
    ? [
        { id: 1, label: "Grupo A" },
        { id: 2, label: "Grupo B" },
        { id: 3, label: "Grupo C" },
      ]
    : [];

  const materiasFiltradas = listas.materias.filter(
    (m) => m.cid === Number(academicData.quarterId)
  );

  const toggleMateria = (id) => {
    const idNum = Number(id);
    setAcademicData((prev) => ({
      ...prev,
      subjects: prev.subjects.includes(idNum)
        ? prev.subjects.filter((s) => s !== idNum)
        : [...prev.subjects, idNum],
    }));
  };

  const steps = [
    { num: 1, title: "Datos Personales" },
    { num: 2, title: "Selección Académica" },
    { num: 3, title: "Confirmar Inscripción" },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-bg-main)] pb-10 transition-colors duration-300">
      <Navbar />

      <main className="container mx-auto px-4 mt-8 max-w-3xl animate-fade-in">
        {/* HEADER */}
        <div className="flex justify-between mb-8 relative">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-[var(--color-border)] -z-10 rounded-full"></div>
          {steps.map((s) => (
            <div
              key={s.num}
              className={`flex flex-col items-center bg-[var(--color-bg-main)] px-2 ${
                step >= s.num ? "opacity-100" : "opacity-50"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 ${
                  step >= s.num
                    ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white scale-110"
                    : "bg-[var(--color-bg-card)] border-[var(--color-border)] text-[var(--color-text-secondary)]"
                }`}
              >
                {s.num}
              </div>
              <span className="text-xs font-medium mt-2 text-[var(--color-text-main)]">
                {s.title}
              </span>
            </div>
          ))}
        </div>

        {/* BODY */}
        <div className="bg-[var(--color-bg-card)] p-8 rounded-2xl shadow-xl border border-[var(--color-border)] min-h-[450px] flex flex-col justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[var(--color-text-main)] mb-1">
              {steps[step - 1].title}
            </h2>
            <p className="text-sm text-[var(--color-text-secondary)] mb-6">
              Paso {step} de 3
            </p>

            {/* PASO 1 */}
            {step === 1 && (
              <div className="space-y-4 animate-fade-in">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-bold text-[var(--color-text-secondary)]">
                      Nombre *
                    </label>
                    <Input
                      value={newStudent.nombre}
                      onChange={(e) =>
                        setNewStudent({
                          ...newStudent,
                          nombre: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-[var(--color-text-secondary)]">
                      Apellido *
                    </label>
                    <Input
                      value={newStudent.apellido}
                      onChange={(e) =>
                        setNewStudent({
                          ...newStudent,
                          apellido: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-bold text-[var(--color-text-secondary)]">
                      Matrícula *
                    </label>
                    <Input
                      value={newStudent.matricula}
                      onChange={(e) =>
                        setNewStudent({
                          ...newStudent,
                          matricula: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-[var(--color-text-secondary)]">
                      Contraseña *
                    </label>
                    <Input
                      type="password"
                      value={newStudent.password}
                      onChange={(e) =>
                        setNewStudent({
                          ...newStudent,
                          password: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-[var(--color-text-secondary)]">
                    Email *
                  </label>
                  <Input
                    value={newStudent.email}
                    onChange={(e) =>
                      setNewStudent({ ...newStudent, email: e.target.value })
                    }
                    type="email"
                  />
                </div>
              </div>
            )}

            {/* PASO 2 */}
            {step === 2 && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-blue-50 p-4 rounded-lg mb-4 text-sm text-blue-800 border border-blue-100">
                  <strong>Alumno Creado:</strong> {newStudent.nombre}{" "}
                  {newStudent.apellido} <br />
                  <strong>Username:</strong> {newStudent.matricula} | Rol:
                  Alumno
                </div>

                <SelectField
                  label="Carrera"
                  options={listas.programas}
                  value={academicData.programId}
                  onChange={(e) =>
                    setAcademicData({
                      ...academicData,
                      programId: Number(e.target.value),
                    })
                  }
                />

                <div className="grid grid-cols-2 gap-4">
                  <SelectField
                    label="Cuatrimestre"
                    options={cuatrisFiltrados}
                    value={academicData.quarterId}
                    onChange={(e) =>
                      setAcademicData({
                        ...academicData,
                        quarterId: Number(e.target.value),
                      })
                    }
                    disabled={!academicData.programId}
                  />

                  <SelectField
                    label="Grupo"
                    options={gruposFiltrados}
                    value={academicData.groupId}
                    onChange={(e) =>
                      setAcademicData({
                        ...academicData,
                        groupId: Number(e.target.value),
                      })
                    }
                    disabled={!academicData.quarterId}
                    placeholder="Selecciona grupo..."
                  />
                </div>
              </div>
            )}

            {/* PASO 3 */}
            {step === 3 && (
              <div className="space-y-4 animate-fade-in">
                <p className="text-[var(--color-text-secondary)]">
                  Selecciona las materias a inscribir:
                </p>

                {materiasFiltradas.length === 0 ? (
                  <div className="p-4 border-2 border-dashed rounded-lg text-center opacity-60">
                    No hay materias disponibles.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {materiasFiltradas.map((m) => (
                      <div
                        key={m.id}
                        onClick={() => toggleMateria(m.id)}
                        className={`p-3 rounded-lg border cursor-pointer flex items-center gap-3 ${
                          academicData.subjects.includes(Number(m.id))
                            ? "bg-[var(--color-primary)]/10 border-[var(--color-primary)]"
                            : "border-[var(--color-border)] hover:bg-[var(--color-bg-main)]"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded flex items-center justify-center ${
                            academicData.subjects.includes(Number(m.id))
                              ? "bg-[var(--color-primary)] text-white"
                              : "bg-gray-200"
                          }`}
                        >
                          {academicData.subjects.includes(Number(m.id)) && (
                            <span className="text-xs">✓</span>
                          )}
                        </div>
                        <span>{m.label}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="text-right opacity-70 mt-2 text-sm">
                  {academicData.subjects.length} materias seleccionadas
                </div>
              </div>
            )}
          </div>

          {/* FOOTER BUTTONS */}
          <div className="flex justify-between mt-8 pt-6 border-t border-[var(--color-border)]">
            <Button
              variant="secondary"
              onClick={() => setStep(step > 1 ? step - 1 : 1)}
              disabled={step === 1}
            >
              Atrás
            </Button>

            <Button
              variant={step === 3 ? "success" : "primary"}
              onClick={handleNext}
              isLoading={loading}
            >
              {step === 1
                ? "Registrar Alumno ➜"
                : step === 3
                ? "Finalizar Inscripción"
                : "Siguiente ➜"}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default EnrollmentWizard;

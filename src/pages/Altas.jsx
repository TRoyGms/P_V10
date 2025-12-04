import { useState } from 'react';
import Navbar from '../components/organisms/Navbar';
import FormField from '../components/molecules/FormField';
import SelectField from '../components/molecules/SelectField';
import Button from '../components/atoms/Button';
import Swal from 'sweetalert2';

const Altas = () => {
  const [activeTab, setActiveTab] = useState('alumno'); 

  const [formData, setFormData] = useState({
    nombre: '', matricula: '', email: '', programaId: '', cuatrimestre: '', 
    materiaNombre: '', docenteNombre: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Enviando datos:", activeTab, formData);
    Swal.fire({
      title: '¡Registro Exitoso!',
      text: `Se ha dado de alta el ${activeTab} correctamente en la Base de Datos Local.`,
      icon: 'success',
      confirmButtonColor: 'var(--color-primary)',
      background: 'var(--color-bg-card)', 
      color: 'var(--color-text-main)'
    });
  };

  const TabButton = ({ id, label, icon }) => (
    <button
      onClick={() => setActiveTab(id)}
      type="button"
      className={`flex-1 py-3 px-4 text-sm font-medium border-b-2 transition-all duration-300 flex items-center justify-center gap-2
        ${activeTab === id 
          ? 'border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary)]/5' 
          : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-main)] hover:bg-[var(--color-bg-main)]'
        }`}
    >
      <span>{icon}</span>
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-[var(--color-bg-main)] transition-colors duration-300 pb-10">
      <Navbar />

      <main className="container mx-auto px-4 mt-8 max-w-4xl animate-fade-in">
        <div className="bg-[var(--color-bg-card)] rounded-2xl shadow-xl border border-[var(--color-border)] overflow-hidden">
          
          <div className="p-6 border-b border-[var(--color-border)]">
            <h2 className="text-2xl font-bold text-[var(--color-text-main)]">Módulo de Alta</h2>
            <p className="text-[var(--color-text-secondary)]">Registro de información en la Base de Datos Local</p>
          </div>

          <div className="flex border-b border-[var(--color-border)] overflow-x-auto">
            <TabButton id="programa" label="Programa" icon="🎓" />
            <TabButton id="materia" label="Materia" icon="📚" />
            <TabButton id="docente" label="Docente" icon="👨‍🏫" />
            <TabButton id="alumno" label="Alumno" icon="👨‍🎓" />
          </div>

          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {activeTab === 'alumno' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                  <div className="md:col-span-2">
                    <h3 className="text-lg font-semibold text-[var(--color-text-main)] mb-4">Datos del Estudiante</h3>
                  </div>
                  <FormField label="Nombre Completo" name="nombre" placeholder="Ej: Juan Pérez" value={formData.nombre} onChange={handleChange} />
                  <FormField label="Matrícula" name="matricula" placeholder="Ej: 213001" value={formData.matricula} onChange={handleChange} />
                  <FormField label="Correo Electrónico" name="email" type="email" placeholder="juan@ejemplo.com" value={formData.email} onChange={handleChange} />
                  <SelectField label="Programa" name="programaId" value={formData.programaId} onChange={handleChange} options={[{id: 1, label: 'Ing. Software'}]} />
                  <SelectField label="Cuatrimestre" name="cuatrimestre" value={formData.cuatrimestre} onChange={handleChange} options={[{id: 1, label: '1ro'}]} />
                </div>
              )}

              {/* Otros formularios simplificados para no extender tanto */}
              {activeTab !== 'alumno' && (
                <div className="text-center py-10 text-[var(--color-text-secondary)]">
                    Formulario de {activeTab} listo para conectar.
                </div>
              )}

              <div className="pt-6 border-t border-[var(--color-border)] flex justify-end">
                <Button type="submit" variant="primary">Guardar en BD</Button>
              </div>
            </form>
          </div>

        </div>
      </main>
    </div>
  );
};

export default Altas;
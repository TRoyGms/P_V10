import Button from '../atoms/Button';
import StatusBadge from '../atoms/StatusBadge';

const StudentTable = ({ students = [], onSyncStudent }) => {
  if (students.length === 0) {
    return (
      <div className="p-8 text-center bg-[var(--color-bg-card)] rounded-xl border border-dashed border-[var(--color-border)]">
        <p className="text-[var(--color-text-secondary)]">No hay alumnos seleccionados.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden border border-[var(--color-border)] rounded-xl shadow-lg bg-[var(--color-bg-card)] transition-colors duration-300">
      <table className="min-w-full divide-y divide-[var(--color-border)]">
        <thead className="bg-[var(--color-bg-main)]">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-wider">Matrícula</th>
            <th className="px-6 py-3 text-left text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-wider">Nombre Completo</th>
            <th className="px-6 py-3 text-left text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-wider">Estado Moodle</th>
            <th className="px-6 py-3 text-right text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-wider">Acciones</th>
          </tr>
        </thead>
        <tbody className="bg-[var(--color-bg-card)] divide-y divide-[var(--color-border)] text-[var(--color-text-main)]">
          {students.map((student) => (
            <tr key={student.id} className="hover:bg-[var(--color-bg-main)] transition-colors">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                {student.matricula}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm">
                {student.nombre} {student.apellido}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <StatusBadge status={student.moodle_status || "pending"} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <Button 
                  variant="success" 
                  onClick={() => onSyncStudent(student.id)}
                  disabled={student.moodle_status === 'synced'}
                >
                  {student.moodle_status === 'synced' ? 'Listo' : 'Sincronizar'}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default StudentTable;
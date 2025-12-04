import { NavLink } from 'react-router-dom';
import ThemeToggle from '../atoms/ThemeToggle';

const Navbar = () => {
  const getLinkClass = ({ isActive }) => 
    `px-4 py-2 rounded-md transition-all font-medium duration-200 ${
      isActive 
        ? "bg-[var(--color-primary)] text-white shadow-lg shadow-[var(--color-primary)]/30" 
        : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-main)] hover:text-[var(--color-primary)]"
    }`;

  return (
    <nav 
      className="border-b border-[var(--color-border)] px-6 py-4 flex justify-between items-center transition-colors duration-300 sticky top-0 z-50 shadow-sm"
      style={{ backgroundColor: 'var(--color-bg-navbar)' }} // <--- AQUÍ APLICAMOS EL COLOR ESPECÍFICO
    >
      <div className="flex items-center gap-3">
        <div className="bg-[var(--color-primary)] text-white p-2 rounded-lg shadow-lg shadow-[var(--color-primary)]/20 transition-colors duration-300">
          <img src="/UP.png" alt="Logo UP2" className="h-10 w-10 object-contain" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-[var(--color-text-main)] leading-tight">PLATINUM V10</h1>
          <p className="text-xs text-[var(--color-text-secondary)]">Plataforma de Control Escolar</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex gap-2">
          <NavLink to="/" className={getLinkClass}>Dashboard</NavLink>
          <NavLink to="/academic" className={getLinkClass}>Academia</NavLink> {/* Nuevo */}
          <NavLink to="/enrollment" className={getLinkClass}>Inscripción</NavLink> {/* Nuevo */}
        </div>
        <div className="border-l border-[var(--color-border)] pl-4 ml-2">
            <ThemeToggle />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
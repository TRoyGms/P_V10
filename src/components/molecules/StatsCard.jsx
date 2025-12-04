const StatsCard = ({ title, value, icon, color }) => {
  // Ajustamos el fondo del icono para que use el color primario si no se especifica
  // o mantenemos la lógica pero aseguramos que el texto principal sea visible
  
  return (
    <div className="bg-[var(--color-bg-card)] p-6 rounded-xl shadow-lg border border-[var(--color-border)] hover:border-[var(--color-primary)] transition-all duration-300 flex items-center gap-4 group">
      <div className={`p-3 rounded-lg bg-[var(--color-bg-main)] text-[var(--color-primary)] group-hover:bg-[var(--color-primary)] group-hover:text-white transition-colors`}>
        {icon || <span className="text-xl">📊</span>}
      </div>
      <div>
        <p className="text-sm font-medium text-[var(--color-text-secondary)]">{title}</p>
        <h3 className="text-2xl font-bold text-[var(--color-text-main)]">{value}</h3>
      </div>
    </div>
  );
};

export default StatsCard;
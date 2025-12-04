const Button = ({ children, onClick, type = "button", variant = "primary", disabled = false, isLoading = false }) => {
  // ... lógica base igual ...
  const baseStyles = "inline-flex items-center justify-center px-4 py-2 font-semibold transition-all duration-200 rounded-lg shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";
  
  // Usamos clases arbitrarias de Tailwind [] para inyectar nuestras variables CSS
  const variants = {
    primary: "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] shadow-[var(--color-primary)]/30",
    secondary: "bg-transparent border border-[var(--color-border)] text-[var(--color-text-main)] hover:bg-[var(--color-bg-main)]",
    success: "bg-emerald-600 text-white hover:bg-emerald-700", // Este lo dejamos fijo o creamos variable si quieres
    danger: "bg-red-600 text-white hover:bg-red-700",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`${baseStyles} ${variants[variant] || variants.primary}`}
    >
      {isLoading ? "Cargando..." : children}
    </button>
  );
};
export default Button;
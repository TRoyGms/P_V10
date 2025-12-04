const Input = ({ 
  type = "text", 
  name, 
  value, 
  onChange, 
  placeholder, 
  disabled = false, 
  error = false 
}) => {
  return (
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className={`
        w-full px-4 py-2 rounded-lg outline-none transition-all border shadow-sm
        /* COLORES DINÁMICOS */
        bg-[var(--color-bg-input)] 
        text-[var(--color-text-main)] 
        placeholder-[var(--color-text-secondary)]
        
        ${error 
          ? "border-red-500 focus:ring-red-500 focus:border-red-500" 
          : "border-[var(--color-border)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
        }
        
        disabled:opacity-60 disabled:cursor-not-allowed
      `}
    />
  );
};

export default Input;
import Label from '../atoms/Label';

const SelectField = ({ label, name, value, onChange, options = [], disabled = false, placeholder = "Selecciona..." }) => {
  return (
    <div className="flex flex-col gap-1 w-full">
      <Label htmlFor={name}>{label}</Label>
      
      <div className="relative">
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`
            w-full px-4 py-2 appearance-none rounded-lg outline-none transition-all border
            bg-[var(--color-bg-card)] text-[var(--color-text-main)] border-[var(--color-border)]
            focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
        >
          <option value="" disabled className="text-gray-400">{placeholder}</option>
          {options.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label || opt.nombre}
            </option>
          ))}
        </select>
        
        <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-[var(--color-text-secondary)]">
          <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default SelectField;
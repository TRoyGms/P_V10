import { Input, Label } from '../atoms';

const FormField = ({ 
  label, 
  name, 
  type = "text", 
  value, 
  onChange, 
  placeholder, 
  error, 
  disabled 
}) => {
  return (
    <div className="flex flex-col gap-1 w-full">
      <Label htmlFor={name} required={true}>
        {label}
      </Label>
      
      <Input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        error={!!error}
        disabled={disabled}
      />
      
      {error && (
        <span className="text-xs text-red-500 font-medium animate-pulse">
          {error}
        </span>
      )}
    </div>
  );
};

export default FormField;
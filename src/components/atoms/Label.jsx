const Label = ({ children, htmlFor, required = false }) => {
  return (
    <label 
      htmlFor={htmlFor} 
      className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors"
    >
      {children}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
  );
};

export default Label;
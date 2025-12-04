const StatusBadge = ({ status }) => {
  const styles = {
    synced: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800",
    pending: "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800",
    error: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800",
  };

  let variant = styles.pending;
  if (status === 'synced') variant = styles.synced;
  if (status === 'error') variant = styles.error;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variant}`}>
      {status === 'synced' ? "Sincronizado" : status === 'pending' ? "Pendiente" : "Error"}
    </span>
  );
};
export default StatusBadge;
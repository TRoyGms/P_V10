import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import ProgramManager from './pages/ProgramManager'; // Nueva vista jerárquica
import EnrollmentWizard from './pages/EnrollmentWizard'; // El Wizard
// NO importes ThemeProvider aquí, ya está en main.jsx

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/academic" element={<ProgramManager />} />
        <Route path="/enrollment" element={<EnrollmentWizard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
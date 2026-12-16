

import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";


import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import BoardPage from "./pages/BoardPage";

// Só deixa abrir a página se houver token de login; senão, manda para /login
function RotaProtegida({ children }) {
  if (!localStorage.getItem("token")) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function App() {
  const handleLoginSuccess = () => {
    // O token é salvo pela LoginPage; a RotaProtegida lê direto do localStorage
  };

 
  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={<LoginPage onLoginSuccess={handleLoginSuccess} />}
        />

        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/board"
          element={
            <RotaProtegida>
              <BoardPage onLogout={handleLogout} />
            </RotaProtegida>
          }
        />

        <Route path="*" element={<Navigate to="/board" replace />} />
      </Routes>
    </Router>
  );
}

export default App;

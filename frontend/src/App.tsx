import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Salles from './pages/Salles';
import SalleDetail from './pages/SalleDetail';
import Organismes from './pages/Organismes';
import OrganismeDetail from './pages/OrganismeDetail';
import Reservations from './pages/Reservations';
import Refusees from './pages/Refusees';
import Annulees from './pages/Annulees';
import Parametres from './pages/Parametres';
import Utilisateurs from './pages/Utilisateurs';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/salles" element={<Salles />} />
        <Route path="/salles/:id" element={<SalleDetail />} />
        <Route path="/organismes" element={<Organismes />} />
        <Route path="/organismes/:id" element={<OrganismeDetail />} />
        <Route path="/reservations" element={<Reservations />} />
        <Route path="/refusees" element={<Refusees />} />
        <Route path="/annulees" element={<Annulees />} />
        <Route path="/parametres" element={<Parametres />} />
        <Route
          path="/utilisateurs"
          element={
            <ProtectedRoute adminOnly>
              <Utilisateurs />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}

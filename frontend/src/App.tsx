import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Salles from './pages/Salles';
import SalleDetail from './pages/SalleDetail';
import Organismes from './pages/Organismes';
import OrganismeDetail from './pages/OrganismeDetail';
import Reservations from './pages/Reservations';
import Parametres from './pages/Parametres';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/salles" element={<Salles />} />
        <Route path="/salles/:id" element={<SalleDetail />} />
        <Route path="/organismes" element={<Organismes />} />
        <Route path="/organismes/:id" element={<OrganismeDetail />} />
        <Route path="/reservations" element={<Reservations />} />
        <Route path="/parametres" element={<Parametres />} />
      </Route>
    </Routes>
  );
}

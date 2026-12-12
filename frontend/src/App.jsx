import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './base/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Video from './pages/Video';
import Inscription from './pages/Inscription';
import Support from './pages/Support';
import PlanDuSite from './pages/PlanDuSite';
import InscriptionReussie from './pages/InscriptionReussie';
import ConnexionReussie from './pages/ConnexionReussie';
import ModifierProfil from './pages/ModifierProfil';
import MesSalons from './pages/MesSalons';
import Salon from './pages/Salon';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/video" element={<Video />} />
          <Route path="/inscription" element={<Inscription />} />
          <Route path="/support" element={<Support />} />
          <Route path="/plan-du-site" element={<PlanDuSite />} />
          <Route path="/inscription-reussie" element={<InscriptionReussie />} />
          <Route path="/connexion-reussie" element={<ConnexionReussie />} />
          <Route path="/modifier-profil" element={<ModifierProfil />} />
          <Route path="/mes-salons" element={<MesSalons />} />
          <Route path="/salon/:code" element={<Salon />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
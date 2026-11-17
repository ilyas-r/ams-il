import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './base/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Video from './pages/Video'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/video" element={<Video />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
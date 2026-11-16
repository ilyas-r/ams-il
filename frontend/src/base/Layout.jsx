import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

export default function Layout() {
  return (
    <div className="layout-wrapper">
      <Header />
      
      <main className="w3-container w3-padding-32 layout-main">
        <Outlet />
      </main>
      
      <Footer />
    </div>
  );
}
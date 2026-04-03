import { Outlet } from 'react-router-dom';

const MainLayout = () => {
  return (
    <div className="main-layout">
      {/* Header component placeholder */}
      <main>
        <Outlet />
      </main>
      {/* Footer component placeholder */}
    </div>
  );
};

export default MainLayout;

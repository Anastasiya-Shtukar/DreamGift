import { Outlet } from "react-router";

import { useAuth } from "../../context/AuthContext.jsx";
import Navbar from "./Navbar.jsx";

function Layout() {
  const { isAuthenticated, isLoading, isError } = useAuth();

  return (
    <div className="min-h-dvh bg-background">
      {!isLoading && !isError && <Navbar isAuthenticated={isAuthenticated} />}

      <main className="mx-auto w-full max-w-7xl px-4 pt-6 pb-28 sm:px-6 md:pb-12 lg:px-8 lg:pt-10">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;

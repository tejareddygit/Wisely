import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../Components/Sidebar";
import Navbar from "../Components/Navbar";

const DashboardLayout = () => {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="min-h-screen
            bg-slate-50 dark:bg-slate-950
            text-slate-900 dark:text-slate-100"
    >
      <Sidebar open={open} setOpen={setOpen} />

      <div className="lg:ml-64">
        <Navbar setOpen={setOpen} />

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

import { NavLink, useNavigate } from "react-router-dom";

import {
  Wallet,
  LayoutDashboard,
  PlusCircle,
  ArrowLeftRight,
  Target,
  ShieldCheck,
  ChartPie,
  BookOpen,
  Settings,
  LogOut,
  X,
} from "lucide-react";

import { useAuth } from "../Hooks/useAuth";

const Sidebar = ({ open, setOpen }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const overview = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "New Transaction", path: "/new-transaction", icon: PlusCircle },
    { name: "Transactions", path: "/transactions", icon: ArrowLeftRight },
    { name: "Accounts", path: "/accounts", icon: Wallet },
  ];

  const planning = [
    { name: "Dream Goals", path: "/dream-goals", icon: Target },
    { name: "Emergency Fund", path: "/emergency-fund", icon: ShieldCheck },
    { name: "Monthly Budget", path: "/budget", icon: ChartPie },
    { name: "Investment Learning", path: "/investments", icon: BookOpen },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      alert("Unable to logout. Please try again.");
    }
  };

  const renderLinks = (items) => {
    return items.map(({ name, path, icon: Icon }) => (
      <NavLink
        key={path}
        to={path}
        onClick={() => setOpen(false)}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-3
                    rounded-lg text-sm transition
                    ${
                      isActive
                        ? "bg-emerald-700 text-white"
                        : "text-emerald-100 hover:bg-emerald-900"
                    }`
        }
      >
        <Icon size={19} />
        {name}
      </NavLink>
    ));
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`
                fixed top-0 left-0 z-40 h-screen w-64
                bg-emerald-950 text-white flex flex-col
                transition-transform duration-300
                ${open ? "translate-x-0" : "-translate-x-full"}
                lg:translate-x-0
            `}
      >
        <div className="flex items-center gap-3 p-6">
          <div className="bg-emerald-600 p-2 rounded-xl">
            <Wallet size={26} />
          </div>

          <div>
            <h1 className="text-xl font-bold">SpendWise</h1>

            <p className="text-xs text-emerald-300">Personal finance</p>
          </div>

          <button
            onClick={() => setOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden ml-auto"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4">
          <p
            className="text-xs text-emerald-400
                        font-semibold px-3 mt-4 mb-2"
          >
            OVERVIEW
          </p>

          <div className="space-y-1">{renderLinks(overview)}</div>

          <p
            className="text-xs text-emerald-400
                        font-semibold px-3 mt-8 mb-2"
          >
            FINANCIAL PLANNING
          </p>

          <div className="space-y-1">{renderLinks(planning)}</div>
        </nav>

        <div className="p-4 border-t border-emerald-900">
          {renderLinks([
            {
              name: "Settings",
              path: "/settings",
              icon: Settings,
            },
          ])}

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full
                            px-3 py-3 text-sm text-red-300
                            hover:bg-emerald-900 rounded-lg"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

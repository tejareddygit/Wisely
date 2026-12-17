import { Menu, Sun, Moon, Monitor } from "lucide-react";
import { useAuth } from "../Hooks/useAuth";
import { useTheme } from "../Hooks/useTheme";

const Navbar = ({ setOpen }) => {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains("dark");

    setTheme(isDark ? "light" : "dark");
  };

  return (
    <header
      className="sticky top-0 z-20 h-16
            bg-white dark:bg-slate-900
            border-b border-slate-200 dark:border-slate-800
            flex items-center justify-between px-4 sm:px-6"
    >
      <div className="flex items-center gap-3">
        <button
          onClick={() => setOpen(true)}
          aria-label="Open sidebar"
          className="lg:hidden"
        >
          <Menu size={24} />
        </button>

        <h2 className="font-semibold">Financial Workspace</h2>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2 rounded-lg
                        hover:bg-slate-100
                        dark:hover:bg-slate-800"
        >
          {theme === "system" ? (
            <Monitor size={20} />
          ) : theme === "dark" ? (
            <Sun size={20} />
          ) : (
            <Moon size={20} />
          )}
        </button>

        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full
                        bg-emerald-100 text-emerald-700
                        flex items-center justify-center font-bold"
          >
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold">{user?.name}</p>

            <p className="text-xs text-slate-500">Personal account</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

const SummaryCard = ({ title, amount, icon, color, subtitle }) => {
  return (
    <div
      className="bg-white dark:bg-slate-900
            border border-slate-200 dark:border-slate-800
            rounded-2xl p-5 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <p
          className="text-sm text-slate-500
                    dark:text-slate-400"
        >
          {title}
        </p>

        <div className={`p-3 rounded-xl ${color}`}>{icon}</div>
      </div>

      <h2 className="text-2xl font-bold mt-3 break-all">{amount}</h2>

      {subtitle && (
        <p
          className="text-xs text-slate-500
                    dark:text-slate-400 mt-2"
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default SummaryCard;

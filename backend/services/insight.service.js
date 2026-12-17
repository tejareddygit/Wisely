export const getInsights = (income, expenses, breakdown, categories) => {
  const insights = [];

  if (income === 0 && expenses === 0) {
    return ["Add transactions to get spending insights."];
  }

  if (expenses > income) {
    insights.push("Your expenses exceed your recorded income this month.");
  }

  if (income > expenses) {
    const rate = ((income - expenses) / income) * 100;

    insights.push(`You saved ${rate.toFixed(1)}% of your income this month.`);
  }

  if (expenses > 0) {
    const wantPercent = (breakdown.want / expenses) * 100;

    if (wantPercent > 30) {
      insights.push(
        "More than 30% of your spending is on wants. Review your optional expenses.",
      );
    }
  }

  if (categories.length > 0) {
    insights.push(
      `${categories[0].name} is your largest spending category this month.`,
    );
  }

  return insights;
};

export const getInsights = (income, expenses, breakdown, categories) => {
  const insights = [];

  if (income === 0 && expenses === 0) {
    return ["Add transactions to get spending insights."];
  }

  // Expenses exceed recorded income
  if (expenses > income) {
    insights.push(
      "Your expenses exceed your recorded income this month. Review your spending and available balances.",
    );
  }

  // Positive monthly surplus
  if (income > expenses) {
    const rate = ((income - expenses) / income) * 100;

    insights.push(
      `${rate.toFixed(1)}% of your recorded income remains unspent this month. Consider allocating some of your surplus towards your savings goals.`,
    );
  }

  // Income and expenses are equal
  if (income > 0 && income === expenses) {
    insights.push(
      "Your recorded income and expenses are equal this month. You have no monthly surplus.",
    );
  }

  // Optional spending analysis
  if (expenses > 0) {
    const wantPercent = (breakdown.want / expenses) * 100;

    if (wantPercent > 30) {
      insights.push(
        `${wantPercent.toFixed(1)}% of your spending is on bonus expenses. Consider reviewing your optional purchases.`,
      );
    }
  }

  // Largest spending category
  if (categories.length > 0) {
    insights.push(
      `${categories[0].name} is your largest spending category this month.`,
    );
  }

  return insights;
};

// Why a tab is greyed, said in its tooltip (owner, 2026-12-26: every greyed
// control says why). The whole panel is inactive without a Source, Graph,
// Chart or Table window, as its notice says; otherwise only Overview works
// until a Graph, Chart or Table window is in front.
export const contextTabTooltip = (tab, { isPanelDisabled = false, isTabDisabled = false } = {}) => {
  const name = tab.tooltip || tab.label;
  if (isPanelDisabled) return `${name} (open a Source, Graph, Chart or Table window)`;
  if (isTabDisabled) return `${name} (select a Graph, Chart or Table window)`;
  return name;
};

import { RotateCcw } from "../../../components/UiIcons.jsx";
import { getProblemCategoryLabel } from "../problemCategories.js";

import "./RecurringIssues.css";

export default function RecurringIssues({ issues }) {
  return (
    <div className="recurring-issues">
      <h4 className="recurring-issues-heading">
        <RotateCcw size={16} /> Recurring Issues
      </h4>
      <ul className="recurring-issues-list" role="list">
        {issues.map(({ category, count }) => (
          <li key={category}>
            <strong>{getProblemCategoryLabel(category)}</strong>
            <span>{count} {count === 1 ? "visit" : "visits"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

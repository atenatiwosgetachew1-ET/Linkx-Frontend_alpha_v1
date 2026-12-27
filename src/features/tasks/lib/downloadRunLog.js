// Download log (B-76, live 2026-12-27): the Service's whole log of the run
// when it has one (GET /api/v1/tasks/<task_id>/log), else the lines this page
// kept (at most 5,000). The run-settings remark goes first either way.
import { fetchTaskLog } from '../../../services/tasksApi.js';
import { recordExport } from '../../../services/exportAudit.js';
import { taskLogHead } from './taskFormat.js';

const save = (text, fileName) => {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
};

// Gives 'whole' (the Service's log), 'kept' (this page's lines) or ''.
export const downloadRunLog = async ({ apiFetch, task, keptText, keptRows, fileName, recordId }) => {
  if (apiFetch && task?.serverId) {
    try {
      const whole = await fetchTaskLog(apiFetch, task.serverId);
      if (whole) {
        const rows = whole.split('\n').filter(Boolean).length;
        recordExport({ kind: 'log', recordId: recordId || task.serverId, rows }); // B-64
        save(taskLogHead(task) + whole + (whole.endsWith('\n') ? '' : '\n'), fileName);
        return 'whole';
      }
    } catch { /* the lines kept here instead */ }
  }
  if (!keptText) return '';
  recordExport({ kind: 'log', recordId, rows: keptRows }); // B-64
  save(taskLogHead(task) + keptText, fileName);
  return 'kept';
};

// A 200 answer is only read as a list when it has the list's shape (quality
// audit F-007, 2026-12-03). A proxy's HTML page, a time-out page or a changed
// shape used to read as "no records": a zero the Service never said. The
// Service agrees such an answer is an error (its answer to C-10, 2026-12-03).
//
// List routes answer { data: [...], count: n } (reports add limit, offset…).

export const UNREADABLE_ANSWER = 'unreadable_answer';
export const UNREADABLE_ANSWER_MESSAGE = 'The Service’s answer could not be read. Nothing is shown from it; try again.';

export const unreadableAnswer = (message = UNREADABLE_ANSWER_MESSAGE) => Object.assign(new Error(message), { code: UNREADABLE_ANSWER });
export const isUnreadableAnswer = (error) => error?.code === UNREADABLE_ANSWER;

// -> { rows, count }, or throws unreadableAnswer(). count: the total the
// Service gave; a list without one is refused too (every list route sends it).
export const readListAnswer = (answer) => {
  const count = answer && typeof answer === 'object' ? Number(answer.count) : NaN;
  if (!answer || typeof answer !== 'object' || !Array.isArray(answer.data) || answer.count === null || answer.count === '' || !Number.isInteger(count) || count < 0) throw unreadableAnswer();
  return { rows: answer.data, count };
};

// @vitest-environment jsdom
import React from 'react';
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { FORMAT_RULES_FULL_HINT, MAX_FORMAT_RULES, normalizeRule } from '../lib/conditionalFormatting.js';
import GraphFormattingBox from './GraphFormattingBox.jsx';

afterEach(cleanup);

const rulesOf = (count) => Array.from({ length: count }, (_, index) => normalizeRule({ id: `r${index}`, target: 'node', style: { fill: '#ff0000' } }));

describe('conditional formatting keeps at most 50 rules (owner, 2026-12-24)', () => {
  it('stops adding at the limit and says why', () => {
    render(<GraphFormattingBox rules={rulesOf(MAX_FORMAT_RULES)} onApply={vi.fn()} onClose={vi.fn()} />);
    for (const name of ['+ Node rule', '+ Link rule', 'Colour by a property…']) {
      const button = screen.getByRole('button', { name });
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute('title', FORMAT_RULES_FULL_HINT);
    }
    expect(screen.getByRole('button', { name: 'Duplicate rule 1' })).toBeDisabled();
  });

  it('adds freely below it', () => {
    render(<GraphFormattingBox rules={rulesOf(3)} onApply={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByRole('button', { name: '+ Node rule' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Duplicate rule 1' })).toBeEnabled();
  });
});

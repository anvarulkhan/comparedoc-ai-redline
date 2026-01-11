import { DiffResult } from '../types';

// A simple word-level diff implementation
// This is a simplified O(ND) algorithm or similar concept to avoid heavy external deps for this demo.

export const computeDiff = (text1: string, text2: string): DiffResult => {
  if (!text1 && !text2) return { html: '', additions: 0, deletions: 0 };
  
  // Normalize line breaks
  const t1 = text1.replace(/\r\n/g, '\n');
  const t2 = text2.replace(/\r\n/g, '\n');

  const words1 = splitIntoWords(t1);
  const words2 = splitIntoWords(t2);

  // Compute Longest Common Subsequence
  const matrix: number[][] = [];
  for (let i = 0; i <= words1.length; i++) {
    matrix[i] = new Array(words2.length + 1).fill(0);
  }

  for (let i = 1; i <= words1.length; i++) {
    for (let j = 1; j <= words2.length; j++) {
      if (words1[i - 1] === words2[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1] + 1;
      } else {
        matrix[i][j] = Math.max(matrix[i - 1][j], matrix[i][j - 1]);
      }
    }
  }

  // Backtrack to find diff
  let i = words1.length;
  let j = words2.length;
  const parts: string[] = [];
  let adds = 0;
  let dels = 0;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && words1[i - 1] === words2[j - 1]) {
      parts.unshift(escapeHtml(words1[i - 1]));
      i--;
      j--;
    } else if (j > 0 && (i === 0 || matrix[i][j - 1] >= matrix[i - 1][j])) {
      parts.unshift(`<span class="diff-ins">${escapeHtml(words2[j - 1])}</span>`);
      adds++;
      j--;
    } else {
      parts.unshift(`<span class="diff-del">${escapeHtml(words1[i - 1])}</span>`);
      dels++;
      i--;
    }
  }

  return {
    html: parts.join(''),
    additions: adds,
    deletions: dels
  };
};

function splitIntoWords(text: string): string[] {
  // Split by keeping delimiters (spaces, punctuation, newlines)
  return text.split(/([ \t\n\r\f\v,.!?;:()"]+)/).filter(Boolean);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
    .replace(/\n/g, "<br/>");
}

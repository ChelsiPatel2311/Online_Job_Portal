/**
 * MarkdownRenderer — dependency-free Markdown → React for assistant replies.
 *
 * Supports: headings (#, ##, ###), bullet & numbered lists, fenced code
 * blocks (```lang) with a copy button, pipe tables, blockquotes, bold,
 * italic, inline code and simple links. Renders as real elements — never
 * dangerouslySetInnerHTML — so model output cannot inject markup.
 */

import React, { useState } from 'react';
import { FaCopy, FaCheck } from 'react-icons/fa';

// ── Inline formatting: **bold**, *italic*, `code`, [text](url) ────────────────
const renderInline = (text, keyBase) => {
  const parts = [];
  const regex = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\)|\*[^*\n]+\*)/g;
  let last = 0;
  let m;
  let i = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('**')) {
      parts.push(<strong key={`${keyBase}-b${i++}`}>{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith('`')) {
      parts.push(<code key={`${keyBase}-c${i++}`}>{tok.slice(1, -1)}</code>);
    } else if (tok.startsWith('[')) {
      const close = tok.indexOf('](');
      const label = tok.slice(1, close);
      const href = tok.slice(close + 2, -1);
      const safe = /^(https?:|\/|#|mailto:)/i.test(href) ? href : '#';
      parts.push(
        <a key={`${keyBase}-a${i++}`} href={safe} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
      );
    } else {
      parts.push(<em key={`${keyBase}-i${i++}`}>{tok.slice(1, -1)}</em>);
    }
    last = m.index + tok.length;
    regex.lastIndex = last;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
};

// ── Code block with copy button ──────────────────────────────────────────────
const CodeBlock = ({ language, code }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable — silently ignore */
    }
  };
  return (
    <div className="aic-codeblock">
      <div className="aic-codeblock-bar">
        <span className="aic-codeblock-lang">{language || 'code'}</span>
        <button type="button" className="aic-codeblock-copy" onClick={copy} aria-label="Copy code">
          {copied ? <FaCheck /> : <FaCopy />} {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre><code>{code}</code></pre>
    </div>
  );
};

// ── Block parser ─────────────────────────────────────────────────────────────
const isTableDivider = (line) => /^\s*\|?[\s:|-]*-{2,}[\s:|-]*\|?\s*$/.test(line) && line.includes('-');
const splitRow = (line) =>
  line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

const MarkdownRenderer = ({ text }) => {
  const lines = String(text ?? '').split('\n');
  const blocks = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (/^\s*```/.test(line)) {
      const language = line.replace(/^\s*```/, '').trim();
      const buf = [];
      i += 1;
      while (i < lines.length && !/^\s*```/.test(lines[i])) {
        buf.push(lines[i]);
        i += 1;
      }
      i += 1; // closing fence (or EOF)
      blocks.push(<CodeBlock key={`code${key++}`} language={language} code={buf.join('\n')} />);
      continue;
    }

    // Heading
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      const level = Math.min(heading[1].length, 3);
      const Tag = `h${level + 3}`; // h4..h6 — keeps chat scale
      blocks.push(
        <Tag key={`h${key++}`} className="aic-md-heading">
          {renderInline(heading[2], `h${key}`)}
        </Tag>
      );
      i += 1;
      continue;
    }

    // Table: header row + divider row
    if (line.includes('|') && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
      const header = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        rows.push(splitRow(lines[i]));
        i += 1;
      }
      blocks.push(
        <div key={`t${key++}`} className="aic-table-wrap">
          <table className="aic-table">
            <thead>
              <tr>{header.map((c, j) => <th key={j}>{renderInline(c, `th${key}-${j}`)}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => <td key={ci}>{renderInline(c, `td${key}-${ri}-${ci}`)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Blockquote
    if (/^\s*>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^\s*>\s?/, ''));
        i += 1;
      }
      blocks.push(
        <blockquote key={`q${key++}`} className="aic-quote">
          {renderInline(buf.join(' '), `q${key}`)}
        </blockquote>
      );
      continue;
    }

    // Bullet list
    if (/^\s*[-*•]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*•]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul${key++}`} className="aic-list">
          {items.map((it, j) => <li key={j}>{renderInline(it, `li${key}-${j}`)}</li>)}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+[.)]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`ol${key++}`} className="aic-list">
          {items.map((it, j) => <li key={j}>{renderInline(it, `li${key}-${j}`)}</li>)}
        </ol>
      );
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Paragraph — gather until a blank line or block start
    const buf = [line];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^\s*```/.test(lines[i]) &&
      !/^(#{1,4})\s+/.test(lines[i]) &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+[.)]\s+/.test(lines[i]) &&
      !/^\s*>\s?/.test(lines[i])
    ) {
      buf.push(lines[i]);
      i += 1;
    }
    blocks.push(<p key={`p${key++}`}>{renderInline(buf.join(' '), `p${key}`)}</p>);
  }

  return <div className="aic-md">{blocks}</div>;
};

export default MarkdownRenderer;

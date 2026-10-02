import { renderMarkdown } from './markdown';

describe('renderMarkdown', () => {
  it('renders headings, paragraphs and inline formatting', () => {
    const html = renderMarkdown('## Hallo\n\nIch bin **Anna** und *du*?');
    expect(html).toContain('<h2>Hallo</h2>');
    expect(html).toContain('<p>Ich bin <strong>Anna</strong> und <em>du</em>?</p>');
  });

  it('renders unordered and ordered lists', () => {
    expect(renderMarkdown('- eins\n- zwei')).toBe('<ul><li>eins</li><li>zwei</li></ul>');
    expect(renderMarkdown('1. eins\n2. zwei')).toBe('<ol><li>eins</li><li>zwei</li></ol>');
  });

  it('renders tables with a header row', () => {
    const html = renderMarkdown('| Gender | Article |\n| --- | --- |\n| masculine | der |');
    expect(html).toContain('<th>Gender</th><th>Article</th>');
    expect(html).toContain('<td>masculine</td><td>der</td>');
  });

  it('renders blockquotes as dialogue lines', () => {
    expect(renderMarkdown('> **A:** Hallo!\n> **B:** Hi!')).toBe(
      '<blockquote><strong>A:</strong> Hallo!<br><strong>B:</strong> Hi!</blockquote>',
    );
  });

  it('escapes HTML so lesson content cannot inject markup', () => {
    const html = renderMarkdown('<img src=x onerror="alert(1)"> & <script>bad()</script>');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<script');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('&amp;');
  });
});

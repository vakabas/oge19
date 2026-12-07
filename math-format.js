'use strict';

const escapeHtml = value => String(value).replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);

// Task text uses parentheses to group compound operands of a slash.
const fractionPattern = /(\([^()\/\n]+\)[a-z]*|[a-z0-9]+(?:[.,][0-9]+)?)\s*[\/⁄]\s*(\([^()\/\n]+\)|[a-z0-9]+(?:[.,][0-9]+)?)|[¼-¾⅐-⅞]/gi;

function formatMath(text) {
  const operand = value => escapeHtml(value.replace(/^\(([^()]*)\)$/, '$1'));
  let html = '';
  let offset = 0;
  for (const match of text.matchAll(fractionPattern)) {
    const [source, top, bottom] = match;
    const [numerator, denominator] = top === undefined
      ? source.normalize('NFKC').split('⁄')
      : [top, bottom];
    html += escapeHtml(text.slice(offset, match.index));
    html += '<math><mfrac><mtext>'+operand(numerator)+'</mtext><mtext>'+operand(denominator)+'</mtext></mfrac></math>';
    offset = match.index + source.length;
  }
  return html + escapeHtml(text.slice(offset));
}

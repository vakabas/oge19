'use strict';

const escapeHtml = value => String(value).replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);

// Task text uses parentheses to group compound operands of a slash.
const fractionPattern = /(\([^()\/\n]+\)[a-z]*|[a-z0-9]+(?:[.,][0-9]+)?)\s*[\/⁄]\s*(\([^()\/\n]+\)|[a-z0-9]+(?:[.,][0-9]+)?)|[¼-¾⅐-⅞]/gi;

// A following factor in √2(x−1) is outside the radical. Parentheses or
// square brackets immediately after √ delimit a compound radicand.
const radicalPattern = /√(?:\(([^()]+)\)|\[([^\]]+)\]|(\d+(?:[.,]\d+)?|[a-z]))/gi;

function mathTokens(value) {
  return Array.from(value.matchAll(/(\d+(?:[.,]\d+)?|[a-z])([²³⁴⁵⁶])?|\S/gi), ([token, base, power]) => {
    if (!base) return '<mo>' + escapeHtml(token) + '</mo>';
    const tag = /^\d/.test(base) ? 'mn' : 'mi';
    const atom = `<${tag}>${base}</${tag}>`;
    return power ? `<msup>${atom}<mn>${power.normalize('NFKC')}</mn></msup>` : atom;
  }).join('');
}

function withRadicals(value, formula = false) {
  const plain = formula ? mathTokens : escapeHtml;
  let html = '';
  let offset = 0;
  for (const match of value.matchAll(radicalPattern)) {
    const [source, parens, brackets, atom] = match;
    const root = '<msqrt>' + mathTokens(parens || brackets || atom) + '</msqrt>';
    html += plain(value.slice(offset, match.index));
    html += formula ? root : '<math>' + root + '</math>';
    offset = match.index + source.length;
  }
  return html + plain(value.slice(offset));
}

function fractionOperand(value) {
  const inner = value.replace(/^\(([^()]*)\)$/, '$1');
  return inner.includes('√') ? '<mrow>' + withRadicals(inner, true) + '</mrow>'
    : '<mtext>' + escapeHtml(inner) + '</mtext>';
}

function formatMath(text) {
  let html = '';
  let offset = 0;
  for (const match of text.matchAll(fractionPattern)) {
    const [source, top, bottom] = match;
    const [numerator, denominator] = top === undefined
      ? source.normalize('NFKC').split('⁄')
      : [top, bottom];
    html += withRadicals(text.slice(offset, match.index));
    html += '<math><mfrac>' + fractionOperand(numerator) + fractionOperand(denominator) + '</mfrac></math>';
    offset = match.index + source.length;
  }
  return html + withRadicals(text.slice(offset));
}

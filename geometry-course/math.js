// Explicit boundaries keep sums, products and powers together: [a + b/c], √[a² + b²].
const notation = /√\[([^\]]+)\]|\[([^/\]]+)\/([^\]]+)\]/gu;

function mathNode(tag, ...children) {
  const node = document.createElementNS('http://www.w3.org/1998/Math/MathML', tag);
  node.append(...children);
  return node;
}

export function appendText(node, text) {
  let start = 0;
  for (const match of text.matchAll(notation)) {
    const [source, radical, top, bottom] = match;
    const expression = radical
      ? mathNode('msqrt', mathNode('mtext', radical))
      : mathNode('mfrac', mathNode('mtext', top), mathNode('mtext', bottom));
    const math = mathNode('math', expression);
    math.setAttribute('displaystyle', 'true');
    node.append(text.slice(start, match.index), math);
    start = match.index + source.length;
  }
  node.append(text.slice(start));
}

export function searchable(text) {
  return text.replace(notation, (_, root, a, b) => root ? '√(' + root + ')' : a + '/' + b)
    .toLowerCase().replaceAll('ё', 'е').replace(/\s+/gu, '');
}

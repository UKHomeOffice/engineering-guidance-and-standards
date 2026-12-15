import { parseFragment, serialize } from "parse5";

function getText(node) {
  if (node.nodeName === "#text") return node.value;
  return (node.childNodes ?? []).map(getText).join("");
}

export default function removeRequirementsList(content, navigationHtml = "") {
  const html = content ?? "";
  const fragment = parseFragment(html);
  const nodes = fragment.childNodes;
  const headingIndex = nodes.findIndex(node =>
    node.nodeName === "h2" && /^requirement/i.test(getText(node).trim())
  );

  if (headingIndex < 0) return html;

  const listIndex = nodes.findIndex((node, index) =>
    index > headingIndex && node.nodeName !== "#text" && node.nodeName !== "#comment"
  );

  if (listIndex < 0 || nodes[listIndex].nodeName !== "ul") return html;

  nodes.splice(listIndex, 1);
  if (navigationHtml) {
    const navigation = parseFragment(navigationHtml);
    nodes.splice(headingIndex, 0, ...navigation.childNodes);
  }
  return serialize(fragment);
}

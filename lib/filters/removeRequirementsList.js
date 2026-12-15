import { parseFragment, serialize } from "parse5";

function getText(node) {
  if (node.nodeName === "#text") return node.value;
  return (node.childNodes ?? []).map(getText).join("");
}

export function splitStandardContent(content) {
  const html = content ?? "";
  const fragment = parseFragment(html);
  const nodes = fragment.childNodes;
  const headingIndex = nodes.findIndex(node =>
    node.nodeName === "h2" && /^requirement/i.test(getText(node).trim())
  );

  if (headingIndex < 0) return { introduction: html, requirements: "", hasRequirements: false };

  const listIndex = nodes.findIndex((node, index) =>
    index > headingIndex && node.nodeName !== "#text" && node.nodeName !== "#comment"
  );

  if (listIndex < 0 || nodes[listIndex].nodeName !== "ul") {
    return { introduction: html, requirements: "", hasRequirements: false };
  }

  nodes.splice(listIndex, 1);
  const introduction = { ...fragment, childNodes: nodes.slice(0, headingIndex) };
  const requirements = { ...fragment, childNodes: nodes.slice(headingIndex) };
  return {
    introduction: serialize(introduction),
    requirements: serialize(requirements),
    hasRequirements: true
  };
}

export default function removeRequirementsList(content, navigationHtml = "") {
  const parts = splitStandardContent(content);
  if (!parts.hasRequirements) return parts.introduction;
  if (navigationHtml) {
    return parts.introduction + serialize(parseFragment(navigationHtml)) + parts.requirements;
  }
  return parts.introduction + parts.requirements;
}

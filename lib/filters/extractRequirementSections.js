import { parseFragment, serialize } from "parse5";

function getAttribute(node, name) {
    return node.attrs?.find(attribute => attribute.name === name)?.value;
}

function getText(node) {
    if (node.nodeName === "#text") {
        return node.value;
    }

    return (node.childNodes ?? []).map(getText).join("");
}

function isHeadingOrDivider(node) {
    return /^h[23]$/.test(node.nodeName) || node.nodeName === "hr";
}

export default function extractRequirementSections(templateContents, standardId) {
    if (!standardId) {
        throw new Error("Standard requirements need a standard ID.");
    }

    const standardNumberMatch = /^SEGAS-00(\d{3})$/.exec(standardId);
    if (!standardNumberMatch) {
        throw new Error(`Standard ID "${standardId}" must be in the range SEGAS-00000 to SEGAS-00999.`);
    }
    const requirementStandardId = `S-${standardNumberMatch[1]}`;

    const content = templateContents ?? "";
    const nodes = parseFragment(content, { sourceCodeLocationInfo: true }).childNodes;
    const requirementHeadingIndex = nodes.findIndex(node =>
        node.nodeName === "h2" && /^requirement/i.test(getText(node).trim())
    );
    const requirementHeading = nodes[requirementHeadingIndex];

    if (!requirementHeading?.sourceCodeLocation) {
        throw new Error("Requirements need a level-two requirement heading.");
    }

    const requirements = [];
    let lastRequirementHeadingIndex = requirementHeadingIndex;
    for (let index = requirementHeadingIndex + 1; index < nodes.length; index += 1) {
        const heading = nodes[index];
        if (heading.nodeName === "h2") {
            break;
        }
        if (heading.nodeName !== "h3") {
            continue;
        }

        const sectionId = getAttribute(heading, "id");
        if (!sectionId || !heading.sourceCodeLocation) {
            throw new Error(`Requirement "${getText(heading).trim()}" needs a section anchor.`);
        }

        const nextSection = nodes.slice(index + 1).find(isHeadingOrDivider);
        const descriptionEnd = nextSection?.sourceCodeLocation?.startOffset ?? content.length;
        const description = serialize(parseFragment(
            content.slice(heading.sourceCodeLocation.endOffset, descriptionEnd)
        )).trim();

        requirements.push({
            title: getText(heading).trim().replace(/\s+/g, " "),
            sectionId,
            requirementLetter: getAttribute(heading, "data-requirement-id"),
            description
        });
        lastRequirementHeadingIndex = index;
    }

    if (requirements.length === 0) {
        throw new Error("Requirements need one or more level-three requirement headings.");
    }

    const assignedLetters = new Set();
    for (const requirement of requirements) {
        if (!requirement.requirementLetter) {
            throw new Error(`Requirement "${requirement.title}" needs a data-requirement-id attribute.`);
        }
        if (!/^[A-Z]$/.test(requirement.requirementLetter)) {
            throw new Error(`Requirement letter "${requirement.requirementLetter}" must be a single uppercase letter from A to Z.`);
        }
        if (assignedLetters.has(requirement.requirementLetter)) {
            throw new Error(`Requirement letter "${requirement.requirementLetter}" must be unique within the standard.`);
        }
        assignedLetters.add(requirement.requirementLetter);
        requirement.requirementId = `${requirementStandardId}-${requirement.requirementLetter}`;
    }

    const trailingContentStart = nodes
        .slice(lastRequirementHeadingIndex + 1)
        .find(isHeadingOrDivider)
        ?.sourceCodeLocation?.startOffset ?? content.length;

    return {
        before: content.slice(0, requirementHeading.sourceCodeLocation.endOffset),
        after: content.slice(trailingContentStart),
        headingId: getAttribute(requirementHeading, "id"),
        requirements
    };
}

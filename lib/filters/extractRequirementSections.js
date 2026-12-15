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
            requirementNumber: getAttribute(heading, "data-requirement-id"),
            description
        });
    }

    if (requirements.length === 0) {
        throw new Error("Requirements need one or more level-three requirement headings.");
    }

    const assignedNumbers = new Set();
    for (const requirement of requirements) {
        if (requirement.requirementNumber === undefined) {
            continue;
        }
        if (!/^R\d{3}$/.test(requirement.requirementNumber)) {
            throw new Error(`Requirement number "${requirement.requirementNumber}" must be in R001 format.`);
        }
        if (assignedNumbers.has(requirement.requirementNumber)) {
            throw new Error(`Requirement number "${requirement.requirementNumber}" must be unique within the standard.`);
        }
        assignedNumbers.add(requirement.requirementNumber);
    }

    requirements.forEach((requirement, index) => {
        if (requirement.requirementNumber === undefined) {
            let number = index + 1;
            let requirementNumber = `R${String(number).padStart(3, "0")}`;
            while (assignedNumbers.has(requirementNumber)) {
                number += 1;
                requirementNumber = `R${String(number).padStart(3, "0")}`;
            }
            requirement.requirementNumber = requirementNumber;
            assignedNumbers.add(requirementNumber);
        }
        requirement.requirementId = `${standardId}-${requirement.requirementNumber}`;
    });

    return {
        before: content.slice(0, requirementHeading.sourceCodeLocation.endOffset),
        requirements
    };
}

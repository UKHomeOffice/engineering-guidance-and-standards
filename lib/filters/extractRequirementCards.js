import extractRequirementSections from "./extractRequirementSections.js";

export default function extractRequirementCards(templateContents, standardId) {
    if (!standardId) {
        throw new Error("Standard requirement cards need a standard ID.");
    }

    const requirementSections = extractRequirementSections(templateContents);
    return {
        before: requirementSections.before,
        requirements: requirementSections.requirements.map((requirement, index) => ({
            requirementId: `${standardId}-R${String(index + 1).padStart(3, "0")}`,
            ...requirement,
            menuHref: `#${encodeURIComponent(requirement.sectionId)}`
        }))
    };
}

import extractRequirementSections from "./extractRequirementSections.js";

export default function extractRequirementCards(templateContents, standardId) {
    const requirementSections = extractRequirementSections(templateContents, standardId);
    return {
        before: requirementSections.before,
        requirements: requirementSections.requirements.map(requirement => ({
            ...requirement,
            menuHref: `#${encodeURIComponent(requirement.sectionId)}`
        }))
    };
}

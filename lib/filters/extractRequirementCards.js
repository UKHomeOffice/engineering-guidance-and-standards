import extractRequirementSections from "./extractRequirementSections.js";

export default function extractRequirementCards(templateContents, standardId) {
    const requirementSections = extractRequirementSections(templateContents, standardId);
    return {
        before: requirementSections.before,
        after: requirementSections.after,
        headingId: requirementSections.headingId,
        requirements: requirementSections.requirements.map(requirement => ({
            ...requirement,
            menuHref: `#${encodeURIComponent(requirement.sectionId)}`
        }))
    };
}

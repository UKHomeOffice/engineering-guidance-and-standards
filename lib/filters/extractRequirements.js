import extractRequirementSections from "./extractRequirementSections.js";

// noinspection JSUnusedGlobalSymbols included dynamically
export default function extractRequirements(templateContents, standardId) {
    const { requirements } = extractRequirementSections(templateContents, standardId);
    return requirements.map(({ title, sectionId, requirementId }) => ({
        title,
        id: `#${encodeURIComponent(sectionId)}`,
        requirementId
    }));
}

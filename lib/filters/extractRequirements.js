import extractRequirementSections from "./extractRequirementSections.js";

// noinspection JSUnusedGlobalSymbols included dynamically
export default function extractRequirements(templateContents) {
    const { requirements } = extractRequirementSections(templateContents);
    return requirements.map(({ title, sectionId }) => ({
        title,
        id: `#${encodeURIComponent(sectionId)}`
    }));
}

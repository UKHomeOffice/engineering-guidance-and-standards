import { nextReviewDate, optionalStandardField, standardVersion } from "../../lib/standard-metadata.js";

// noinspection JSUnusedGlobalSymbols included dynamically
export default {
  tags: [],
  category: 'Standard',
  eleventyComputed: {
    viewSource: data => `./docs${data.page.filePathStem}.md?plain=1`,
    standardMetadata: data => ({
      owner: optionalStandardField(data.owner, "owner", data.page.inputPath),
      accountableRole: optionalStandardField(data.accountableRole, "accountableRole", data.page.inputPath),
      governanceGroup: optionalStandardField(data.governanceGroup, "governanceGroup", data.page.inputPath),
      nextReviewDate: nextReviewDate(data.page.date),
      version: standardVersion(data.page.inputPath, data.gitHubRepositoryUrl)
    })
  },
  eleventyNavigation: {
    parent: 'Standards'
  }
};

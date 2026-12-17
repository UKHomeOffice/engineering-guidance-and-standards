---
layout: standard
order: 1
title: Writing a standard
date: 2023-08-04
id: SEGAS-00001
owner: ""
accountableRole: ""
governanceGroup: ""
tags: []
---

To be effective, standards must explicitly state what is expected of engineering teams. This standard prescribes how all future standards will be written. To ensure standards are easy to understand, unambiguous, and maintainable, they need to follow a consistent format.

Standards are comprised of a number of parts which are listed as requirements.
You must detail each one along with a description and any supporting
information.

---

## Requirement(s)

### A standard MUST have an ID {data-requirement-id="A"}

An unambiguous and unique identifier is needed for each standard. Use the format `SEGAS-XXXXX` and include the ID in the page metadata. This provides clarity and can be helpful in communication.

```yaml
layout: standard
order: 1
title: Writing a standard
date: 2024-11-28
id: SEGAS-00001
tags:
  - Example
```

### A standard MUST have a title {data-requirement-id="B"}

A short meaningful name is helpful to reference in conversation. Don't include words like 'Standard', 'Principle', 'Pattern' or 'Guidance' where they are redundant. It must be provided in the page metadata which will form the heading on the page.

```yaml
title: Writing a standard
```

The filename must be the kebab-cased title so that the standard's url matches its title. E.g. `writing-a-standard.md`.  

### A standard MUST have a description {data-requirement-id="C"}

An overview for each standard must be included.  This will add high level information about the collection of requirements that make up the standard. This section will be used as a rationale for the standard as a whole.

It must be no longer than 2 paragraphs and make it very clear whether this standard is relevant to the reader. It will be the first paragraph in the markdown file following the metadata.

### A standard MUST have one or more requirements {data-requirement-id="D"}

The requirements are the explicit expectations of the standard. Engineers need to know what to do to meet the standard and will clearly state what MUST apply.

There must be details on the context and justification of each requirement, as this provides clarity and will add the spirit to the letter of the law.

Write each requirement as a level-three heading followed by its description and any supporting information. Every requirement heading MUST have a `data-requirement-id` attribute. The site automatically generates the requirements menu and a separate card for each heading. Do not add a manual menu list or card markup.

```md
### A standard MUST have an ID {data-requirement-id="A"}
```

The card ID combines the standard ID and requirement letter, for example `SEGAS-00001-A` for standard `SEGAS-00001` and requirement letter `A`. Each requirement letter must be a single uppercase letter from `A` to `Z` and unique within the standard. The site build will fail if a requirement ID is missing, invalid, or duplicated. The attribute does not change the heading's link anchor.

### A standard MUST have tags {data-requirement-id="E"}

We use tags as a means to link entities in the body of standards. From principles, through standards, to patterns and guidance. Tags should be based on the relevant domain to achieve this.

Do not create tags based on other attributes of your standard, like 'Draft' or'Important'.  All tags must be sentence case i.e. Starts with a capital and the rest lower case. These need to be defined in the page metadata and will be automatically displayed at the top of the page.

```yaml
tags:
  - Source management
  - Security
```

### A standard MUST show when it was last updated {data-requirement-id="F"}

Products and services are built to a standard and as time goes by standards evolve. Show the date the standard was last updated. The metadata needs to include the date in YYYY-MM-DD format (see below).

```yaml
date: 2023-12-31
```

The site calculates the next review date as 730 days after this date, matching the default content review alert. Update the date when the standard is amended or formally reviewed. The site also displays the Git commit that last changed the standard and links to that version; even metadata-only changes create a new version.

### A standard MUST identify its owner, accountable role and governance group {data-requirement-id="G"}

Record the team or person responsible for maintaining the standard, the role ultimately accountable for it, and the governance group that approved it in the pull request:

```yaml
owner: Example team
accountableRole: Example accountable role
governanceGroup: Example governance group
```

These values must be supplied for new standards. Existing standards with unknown values are shown as not yet assigned until maintainers provide accurate details. Reviewers must confirm that the recorded governance group approved the pull request; a GitHub team review request alone does not establish approval.
---

## Template

You can use the [standard template](https://github.com/UKHomeOffice/engineering-guidance-and-standards/blob/main/docs/standards/standard.template.md) when creating a new standard.

---

---
layout: standard
order: 1
title: Performance Testing of AI systems
date: 2026-12-09
id: to be assigned
tags:
  - Quality Engineering
  - AI
  - Performance
  - Reliability
  - Observability
---

Teams should performance test AI-based systems to understand how they behave under realistic operating conditions.

Traditional performance testing focuses on measures such as response time, throughput, concurrency and resource utilisation. While these remain important, they are insufficient on their own for AI-based systems. An AI system may continue to meet traditional performance objectives while the quality, accuracy, safety or operational effectiveness of its outputs deteriorates.

AI-based systems can also exhibit performance characteristics that are less common in traditional software. Requests with similar characteristics may require significantly different levels of inference, reasoning, retrieval, orchestration and interaction with external services. These differences can affect processing time, resource consumption, scalability and operating cost. AI systems may also produce different outputs and follow different execution paths when processing equivalent requests.

This standard establishes expectations for performance testing AI-based systems to help engineering teams understand service behaviour, identify performance limits and ensure systems remain effective, reliable, safe and economically sustainable under expected operating conditions.

---

## Requirement(s)

<!-- The requirements menu and cards are generated from the level-three headings below. -->

- AI performance objectives and acceptance criteria MUST be defined.
- AI workload variability MUST be considered during performance testing.
- Operational effectiveness and safety MUST be assessed under load.
- AI performance variability MUST be assessed through repeated execution testing.

### 1. AI performance objectives and acceptance criteria MUST be defined {data-requirement-id="A"}

Teams must define measurable performance objectives and acceptance criteria that reflect the intended purpose and operational characteristics of the AI-based system.

AI performance objectives MUST NOT be limited to traditional measures such as response time, throughput, concurrency or resource utilisation. Teams MUST also consider operational effectiveness, output quality, safety behaviour and operating cost, as appropriate to the system's intended purpose.

Where appropriate, performance objectives should be measured using performance distributions and percentile measures rather than average response times alone.

Example: A document classification service may meet its response time target but fail to meet performance objectives if classification accuracy falls below an agreed threshold or operating costs become unsustainable.

### 2. AI workload variability MUST be considered during performance testing {data-requirement-id="B"}

Teams MUST design performance tests that reflect the variability of AI workloads expected in operation.

Request volume alone is often a poor indicator of workload demand in AI systems, as requests with similar volumes can require significantly different levels of processing, reasoning, retrieval, inference and resource consumption.

Performance testing must include workloads that represent the range of expected operational usage, including activities that place the greatest computational demand on the system.

Example: In a traditional search application, 100 users searching for a policy document may create a broadly predictable workload. In an AI-based assistant, 100 users asking the same policy question may generate very different workloads depending on the information retrieved, processing performed and response generated. Therefore, request volumes alone do not accurately represent AI workload demand.

### 3. Operational effectiveness and safety MUST be assessed under load {data-requirement-id="C"}

Teams MUST assess whether AI-generated responses remain accurate, relevant, complete and safe under representative and increased workloads.

AI systems may continue to meet traditional performance testing measures such as response time, throughput and resource utilisation while the quality, reliability, safety or usefulness of their outputs deteriorates.

AI-based systems may produce less accurate responses, generate more hallucinations, return incomplete outputs, become more susceptible to adversarial inputs, or fail to apply safety controls consistently under load.

Teams must define acceptable quality and safety thresholds and establish appropriate methods for evaluating outputs under load. These methods should use representative evaluation datasets, test scenarios and measurable assessment criteria.

Unacceptable degradation in output quality, operational effectiveness or safety MUST be treated as a service performance failure, even where the AI service remains available and meets its response time objectives.

Example: An AI assistant may continue to meet its response time targets during peak demand, but may begin citing unsupported information, providing incomplete outputs or failing to apply safety controls consistently. Although the service remains available and responsive, it is no longer performing acceptably and should be considered to have failed performance testing.

### 4. AI performance variability MUST be assessed through repeated execution testing {data-requirement-id="D"}

Teams MUST understand how AI system behaviour varies across equivalent requests and repeated executions.

Unlike deterministic systems, AI-enabled software and services may produce different outputs, follow different processing paths or consume different resources when executing the same task. This variability can affect operational effectiveness, safety, performance and cost.

Performance testing should assess acceptable levels of variation and identify the conditions under which variability becomes unacceptable. Repeated executions should be sufficient to establish meaningful performance distributions and identify variations that could affect operational effectiveness, reliability, safety or cost.

Example: Repeated execution of the same summarisation request may produce different outputs, consume different resources or trigger different retrieval and processing activities. Testing should establish whether this variation remains within acceptable limits.

---

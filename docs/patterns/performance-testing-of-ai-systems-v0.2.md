---
layout: pattern
order: 1
title: Performance Testing of AI systems v0.2
date: 2026-10-01
tags:
  - Quality engineering
  - AI
  - Performance
---

Conventional performance testing assumes that workload demand, system behaviour and resource consumption are predictable. Teams apply load, measure response times, throughput and error rates, and use these metrics to determine whether a system can meet its operational and service level objectives.

AI systems challenge these assumptions. The computational effort, latency, cost and output characteristics of a request can vary significantly depending on factors such as prompt complexity, context size, retrieval activity, reasoning requirements and generated output length.

As a result, conventional measures such as requests per second, average response time or system utilisation may not accurately represent real-world performance of AI-based systems.

Like many modern distributed systems, AI-enabled services are often composed of multiple interacting components including:

- Application services
- Databases
- Retrieval mechanisms
- Orchestration layers
- Foundation models
- Safety controls
- External dependencies

Performance is therefore determined by the behaviour of the end-to-end service pipeline rather than any single component.

AI systems can degrade in ways that are not visible through traditional performance metrics. Under increasing load, a system may remain available and continue processing requests while experiencing unacceptable increases in latency, cost, output truncation, retrieval failures, hallucination rates or reduced effectiveness of safety controls.

Conventional performance testing may therefore indicate a successful outcome while the overall quality, safety or operational effectiveness of the service has deteriorated.

Applying traditional performance testing approaches without considering these characteristics can provide a false sense of confidence in an AI system's readiness for production use. Teams require performance testing approaches that evaluate not only scalability and responsiveness, but also the impact of load on quality, safety, reliability and cost.

---

## Solution

Performance testing approaches, workloads, metrics and acceptance criteria should be selected according to the architecture of the AI system under test. Predictive AI systems, retrieval-augmented generation (RAG) systems, agentic workflows and multi-stage generative AI services may exhibit different bottlenecks, scaling characteristics and failure modes, and should be assessed accordingly.

When performance testing AI systems:

### 1. Define service-level performance objectives

- Define measurable performance objectives before testing begins.
- Where applicable, include objectives for inference latency, retrieval performance, response quality, safety control effectiveness, model-serving capacity and operational cost.
- Establish acceptable, degraded and unacceptable operating conditions, including thresholds where output quality or safety controls are no longer acceptable.
- Define the expected service response when those thresholds are exceeded, including any fallback, fail-safe, degraded-mode or human escalation mechanisms.
- Define objectives at the end-to-end service level rather than solely at component level.

### 2. Measure distributions rather than individual results

- Execute scenarios sufficient times to understand variability.
- Measure percentile-based metrics such as P50, P95 and P99 latency rather than relying solely on averages.
- Assess consistency, variability and outliers, not just average performance.
- Establish repeatable workload baselines to support comparison across test executions.
- Where appropriate, control model parameters such as temperature, to reduce variability during comparative testing.

### 3. Model realistic AI workloads

- Do not rely solely on requests-per-second as a representation of demand.
- Consider tokens processed and generated, prompt complexity, context size, retrieval activity, reasoning requirements, multimodal inputs and output length.
- Measure workload using requests, sessions, concurrent users, concurrent inferences and token consumption.
- For conversational systems, test realistic user journeys with progressively accumulating context.

### 4. Test the complete AI service pipeline

- Assess the end-to-end behaviour of the AI-enabled service.
- Include all stages that contribute to service outcomes, such as retrieval services, orchestration layers, model inference services, guardrails, vector databases, APIs, MCP servers, user interfaces and downstream systems.
- Measure the contribution of each stage to overall latency, throughput, quality and operational cost.
- Identify bottlenecks, scaling constraints and failure modes at both component and service levels.
- Validate service behaviour under realistic operating conditions and representative user workflows.

### 5. Measure quality alongside performance

- Assess quality degradation in addition to latency and availability.
- Monitor architecture-appropriate measures such as retrieval effectiveness, relevance, hallucination rates, response completeness and safety control effectiveness, where appropriate.
- Define thresholds and breakpoints beyond which the AI-enabled service is no longer considered effective, safe or fit for purpose.
- Treat unacceptable degradation in quality as a performance failure, even where the system remains technically available.

### 6. Select metrics appropriate to the architecture and risk profile

- Select metrics that reflect the system architecture and intended outcomes and principal risks.
- Use measures that are relevant to the AI system under test. Examples may include inference latency, model-serving throughput, retrieval latency, Time to First Token (TTFT), token generation rate, queue depth, scaling efficiency, resource utilisation and operational cost.
- Continue to collect traditional performance metrics including latency, throughput, utilisation and error rates.

### 7. Test degraded provider conditions and maintain comparability

- Assess behaviour under rate limiting, provider latency, reduced capacity, dependency failure and service unavailability.
- Test fallback mechanisms independently.
- Evaluate alternative models, degraded modes and cached-response strategies.
- Record provider configurations and model versions to support result comparability.

### 8. Establish baselines and performance breakpoints

- Establish performance baselines for representative workloads to support trend analysis, regression detection and capacity planning.
- Ensure sufficient observability exists across the AI service pipeline to identify bottlenecks, degradation and failure modes.
- Identify and document the workload conditions under which latency, cost, service effectiveness, retrieval performance or safety controls become unacceptable.
- Determine architecture-specific breakpoints such as inference capacity, retrieval saturation, provider limits, token throughput limits or scaling constraints where applicable.

---

## Considerations (optional)

- Where governance, security and data handling controls permit, replayed production traffic may provide a more representative workload than synthetic test data. Synthetic datasets can under-represent long-tail behaviours, edge cases and real user interaction patterns.

- AI services often rely on externally managed models and platforms. Changes to provider infrastructure or model versions, may affect performance characteristics independently of changes made by the delivery team.

- Large-scale AI performance testing can consume significant compute capacity, energy and token resources. Testing should therefore be proportionate to risk, without unnecessary resource consumption.

- Performance, quality, safety and cost are often interdependent. Improvements in one characteristic may introduce trade-offs in another. These trade-offs should be assessed explicitly during test design and result interpretation.

- Different AI architectures exhibit different workload characteristics, bottlenecks and failure modes. A classification model, RAG solution, agentic workflow and multi-stage generative AI system are unlikely to share the same performance objectives, constraints or breakpoints.

---

## Examples (optional)

### Example AI Performance Metrics by Test Type

No single metric set is appropriate for all AI systems. Metrics should be selected based on the system architecture, workload characteristics, business objectives and principal risks being assessed. The examples below illustrate measures that may be relevant when performance testing AI-enabled systems.

| Test Type | Example AI-Focused Metrics |
|---|---|
| Load Testing | TTFT and Token generation rate<br>Concurrent inference throughput<br>Retrieval latency (where applicable) |
| Stress Testing | Concurrent inference saturation<br>Hallucination rate under load<br>Guardrail effectiveness under load |
| Spike Testing | TTFT degradation following demand spikes<br>Concurrent inference saturation<br>Token throughput degradation<br>Hallucination rate under spike conditions<br>Guardrail effectiveness under spike conditions |
| Endurance Testing | Token consumption trends<br>Context growth impact over time<br>Retrieval performance drift (where applicable)<br>Model-serving stability |
| Scalability Testing | Concurrent inference capacity<br>Token throughput<br>Scaling efficiency<br>GPU utilisation |
| Breakpoint Testing | Maximum token throughput<br>Maximum concurrent inferences<br>Quality degradation threshold<br>Retrieval degradation threshold (where applicable)<br>GPU saturation point |

Traditional metrics such as response time, throughput, error rates, CPU/GPU utilisation, memory utilisation, network utilisation and operational cost remain relevant across all performance test types and should be collected alongside AI-specific measures where appropriate.

---

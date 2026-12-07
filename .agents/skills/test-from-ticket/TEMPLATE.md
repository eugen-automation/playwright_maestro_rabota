# Test Plan: {ticket_id} — {ticket_title}

**Feature:** {feature_description}  
**Source:** {ticket_url_or_id}  
**Generated:** {date}  
**Design status:** {draft | ready for review | blocked}

## 1. Test Basis

{summary_business_objective_affected_users_and_test_objectives}

### Sources reviewed

| Ref    | Source / location | What it confirms | Limitations   |
| ------ | ----------------- | ---------------- | ------------- |
| SRC-01 | {source}          | {evidence}       | {none_or_gap} |

### Requirements

| Ref   | Requirement summary | Status / ambiguity |
| ----- | ------------------- | ------------------ |
| AC-01 | {requirement}       | {confirmed_or_gap} |

## 2. Test Plan

- **In scope:** {features_platforms_components_and_interfaces}
- **Out of scope:** {explicit_exclusions}
- **Approach and techniques:** {levels_types_manual_exploratory_and_design_techniques}
- **Environment and test data:** {configuration_accounts_permissions_data_setup_and_cleanup}
- **Dependencies:** {services_builds_tools_and_access}
- **Regression:** {affected_workflows_and_verified_tests_to_reuse_or_change}
- **Entry criteria:** {measurable_prerequisites}
- **Exit criteria:** {measurable_coverage_execution_and_defect_conditions}

### Risks

| ID   | Type                | Risk and consequence | Impact | Likelihood | Priority | Coverage / mitigation |
| ---- | ------------------- | -------------------- | ------ | ---------- | -------- | --------------------- |
| R-01 | {product_execution} | {risk}               | {1-3}  | {1-3}      | {H_M_L}  | {case_ids_or_gap}     |

## 3. Test Cases

Group cases by purpose and repeat this block for each deterministic case.

### {TC-ID}: {descriptive_title}

| Field                          | Value                                         |
| ------------------------------ | --------------------------------------------- |
| References                     | {AC_and_risk_refs}                            |
| Priority / category / platform | {priority_category_platform}                  |
| Preconditions and data         | {independent_setup_and_controlled_data}       |
| Cleanup                        | {cleanup_or_none}                             |
| Automation                     | {layer_tool_status_rationale_and_limitations} |

| Step | Action   | Expected result     |
| ---: | -------- | ------------------- |
|    1 | {action} | {observable_result} |

### Optional exploratory charters

| ID     | Mission / linked risk | Focus and evidence to capture |
| ------ | --------------------- | ----------------------------- |
| EXP-01 | {mission}             | {focus_and_evidence}          |

## 4. Automation Summary

| Case IDs   | Preferred / feasible layer | Reuse, extend, or new | Rationale / limitation |
| ---------- | -------------------------- | --------------------- | ---------------------- |
| {case_ids} | {layers}                   | {recommendation}      | {reason_or_blocker}    |

## 5. Traceability

| Requirement / risk | Case or charter IDs | Coverage              | Gap / next action |
| ------------------ | ------------------- | --------------------- | ----------------- |
| {AC_or_R_ref}      | {test_ids_or_none}  | {Covered_Partial_Gap} | {explanation}     |

## 6. Assumptions, Questions, Gaps, and Blockers

- **Assumptions:** {items_or_none}
- **Open questions:** {items_or_none}
- **Coverage gaps:** {items_or_none}
- **Execution blockers:** {items_or_none}

> This document describes test design coverage only. Do not record cases as passed, failed, blocked in execution, or automated without execution or repository evidence.

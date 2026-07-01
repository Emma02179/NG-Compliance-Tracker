/* ==========================================================================
   REGULATIONS DATA
   Starter dataset for the Nigerian Regulatory Compliance Tracker.
   Add new regulations by pushing another object into REGULATIONS —
   the dashboard, filters, detail view and roadmap generator all read
   from this single array, so no other file needs to change.
   ========================================================================== */

const REGULATIONS = [
  {
    id: "ndpa-2023",
    name: "Nigeria Data Protection Act (NDPA) 2023",
    type: "data-protection",
    issuing_body: "NDPC (Nigeria Data Protection Commission)",
    effective_date: "2023-06-12",
    last_amended: "2023-06-12",
    sectors: ["all-sectors"],
    impact_score: 5,
    who_affected: "Data controllers and processors domiciled, resident, or operating in Nigeria; processing occurring inside Nigeria; or processing data of data subjects resident in Nigeria. Higher compliance burdens apply to entities of 'major importance'.",
    key_requirements: [
      "Process personal data strictly based on valid legal grounds (Consent, Contract, Legal Obligation, Vital Interests, Public Interest, or Legitimate Interests).",
      "Observe explicit core principles: fairness, lawfulness, transparency, purpose limitation, data minimization, accuracy, storage limitation, and absolute accountability.",
      "Engage third-party processors only via formal written contracts binding them to Act compliance.",
      "Conduct a formal Data Protection Impact Assessment (DPIA) prior to deploying any high-risk processing operations.",
      "Notify the NDPC within 72 hours of identifying a data breach risking rights/freedoms; communicate directly and immediately to data subjects if risk is high.",
      "Restrict cross-border transfers to nations with verified adequacy or under explicit statutory exemptions (e.g., informed explicit consent).",
      "Mandatory registration with the Commission within 6 months of commencement for data controllers and processors of 'major importance'."
    ],
    compliance_checklist: [
      "Publish an accessible, clear privacy policy disclosing controller identity, specific legal bases, retention schedules, and NDPC complaint mechanisms.",
      "Audit and update all customer-facing consent flows to ensure affirmative, freely given, unbundled actions with a clear mechanism for simple withdrawal.",
      "Draft and execute structured written data processing agreements (DPAs) for all external vendors and sub-processors.",
      "Deploy robust age verification methods and parent/legal guardian consent capture frameworks for children and incapacitated individuals.",
      "Appoint and empower an internal or contracted Data Protection Officer (DPO) to advise on monitoring and manage regulatory communications.",
      "Implement mandatory technical security measures including system encryption, pseudonymisation, incident testing protocols, and access management rules.",
      "Formulate a structured data breach protocol mapping out internal response steps and the mandatory 72-hour regulatory reporting pathway.",
      "Submit statutory registration data (DPO details, metrics, security safeguards) to the NDPC if meeting 'major importance' economic or volume thresholds."
    ],
    related_regulations: ["nimc-002", "firs-004", "ncc-005"],
    resources: ["https://ndpc.gov.ng/"]
  },
  {
    id: "nimc-002",
    name: "NIMC Framework Act 2026",
    type: "identity-management",
    issuing_body: "NIMC (National Identity Management Commission)",
    effective_date: "2026-02-01",
    last_amended: "2026-02-01",
    sectors: ["fintech", "telecoms", "government", "banking"],
    impact_score: 5,
    who_affected: "Fintechs, telcos, financial institutions, and government agencies that verify, store, or transmit NIN (National Identification Number) data through NIMC-linked systems.",
    key_requirements: [
      "Verify NIN through approved NIMC integration channels only",
      "Maintain immutable audit logs of every NIN verification request",
      "Encrypt NIN data at rest and in transit (minimum AES-256 or equivalent)",
      "Undergo periodic security assessments of NIN-handling systems",
      "Limit NIN data retention to the minimum period required for the stated purpose",
      "Report unauthorized NIN access attempts to NIMC within a defined window"
    ],
    compliance_checklist: [
      "Confirm your NIN verification integration uses an approved NIMC channel",
      "Enable tamper-evident audit logging on all identity verification endpoints",
      "Verify encryption at rest and in transit for stored NIN data",
      "Schedule a security assessment of NIN-handling infrastructure",
      "Define and enforce a NIN data retention/deletion policy",
      "Establish an incident reporting path to NIMC"
    ],
    related_regulations: ["ndpa-2023", "cbn-003"],
    resources: ["https://nimc.gov.ng/"]
  },
  {
    id: "cbn-003",
    name: "CBN Cybersecurity Directive for Financial Institutions",
    type: "cybersecurity",
    issuing_body: "Central Bank of Nigeria (CBN)",
    effective_date: "2021-10-01",
    last_amended: "2024-03-15",
    sectors: ["banking", "fintech"],
    impact_score: 5,
    who_affected: "Deposit money banks, microfinance banks, payment service providers, mobile money operators and other CBN-licensed financial institutions.",
    key_requirements: [
      "Enforce multi-factor authentication (MFA) on all privileged and customer-facing systems",
      "Conduct annual, independent penetration testing",
      "Run periodic incident response and breach simulation drills",
      "Deliver mandatory cybersecurity awareness training to all staff",
      "Maintain a board-approved cybersecurity policy and risk framework",
      "Report significant cyber incidents to CBN within the mandated timeframe"
    ],
    compliance_checklist: [
      "Enforce MFA across privileged accounts, admin panels and customer channels",
      "Book and complete an annual third-party penetration test",
      "Run at least one incident response tabletop exercise this year",
      "Deliver staff cybersecurity training with attendance records",
      "Get board sign-off on the cybersecurity policy",
      "Confirm the CBN incident-reporting escalation path is documented and tested"
    ],
    related_regulations: ["nimc-002", "ndpa-2023"],
    resources: ["https://www.cbn.gov.ng/"]
  },
  {
    id: "firs-004",
    name: "FIRS Data Handling Requirements",
    type: "data-protection",
    issuing_body: "Federal Inland Revenue Service (FIRS)",
    effective_date: "2020-06-01",
    last_amended: "2022-11-20",
    sectors: ["all-sectors"],
    impact_score: 3,
    who_affected: "Any organization that collects, transmits, or stores tax-related data, including e-invoicing and TaxPro-Max integrations.",
    key_requirements: [
      "Protect taxpayer data with access controls and encryption",
      "Maintain complete, tamper-resistant audit trails of tax filings and adjustments",
      "Retain tax records for the statutory retention period",
      "Restrict tax data access to authorized personnel only",
      "Provide data to FIRS in the prescribed secure format on request"
    ],
    compliance_checklist: [
      "Apply role-based access control to systems holding tax data",
      "Verify audit trails exist for every tax filing and correction",
      "Confirm records are retained for the statutory period (currently 6 years)",
      "Review and restrict user access lists for tax systems quarterly",
      "Test secure data export/handover procedure for FIRS requests"
    ],
    related_regulations: ["ndpa-2023"],
    resources: ["https://www.firs.gov.ng/"]
  },
  {
    id: "ncc-005",
    name: "NCC Telecom Security Requirements",
    type: "cybersecurity",
    issuing_body: "Nigerian Communications Commission (NCC)",
    effective_date: "2019-03-01",
    last_amended: "2023-09-05",
    sectors: ["telecoms"],
    impact_score: 4,
    who_affected: "Licensed telecom operators, internet service providers (ISPs), and value-added service (VAS) providers.",
    key_requirements: [
      "Secure core network infrastructure against unauthorized access",
      "Protect subscriber data collected during SIM registration and service use",
      "Report network security breaches to NCC within the mandated window",
      "Maintain lawful interception capability under due legal process only",
      "Implement SIM registration and swap fraud controls"
    ],
    compliance_checklist: [
      "Harden core network equipment and review firewall/ACL rules",
      "Audit subscriber data storage for encryption and access control",
      "Document the NCC breach-reporting escalation timeline",
      "Review SIM swap and registration fraud controls",
      "Confirm lawful interception processes have proper legal authorization records"
    ],
    related_regulations: ["ndpa-2023", "nimc-002"],
    resources: ["https://www.ncc.gov.ng/"]
  },
  {
    id: "naicom-006",
    name: "NAICOM Insurance Sector Cybersecurity & Data Protection Guidelines",
    type: "cybersecurity",
    issuing_body: "National Insurance Commission (NAICOM)",
    effective_date: "2021-01-15",
    last_amended: "2023-05-10",
    sectors: ["insurance"],
    impact_score: 3,
    who_affected: "Licensed insurance and reinsurance companies, insurance brokers, and loss adjusters operating in Nigeria.",
    key_requirements: [
      "Protect policyholder personal and financial data",
      "Implement cybersecurity controls proportional to identified risk",
      "Maintain business continuity and disaster recovery plans",
      "Report data breaches affecting policyholders to NAICOM",
      "Conduct periodic third-party vendor risk assessments"
    ],
    compliance_checklist: [
      "Classify and encrypt policyholder data at rest and in transit",
      "Complete a cybersecurity risk assessment against NAICOM guidelines",
      "Test the business continuity / disaster recovery plan",
      "Document the NAICOM breach notification procedure",
      "Assess cybersecurity posture of third-party claims/vendor partners"
    ],
    related_regulations: ["ndpa-2023"],
    resources: ["https://www.naicom.gov.ng/"]
  },
  {
    id: "nerc-007",
    name: "NERC Cybersecurity Guidelines for the Electricity Supply Industry",
    type: "cybersecurity",
    issuing_body: "Nigerian Electricity Regulatory Commission (NERC)",
    effective_date: "2022-08-01",
    last_amended: "2022-08-01",
    sectors: ["energy"],
    impact_score: 4,
    who_affected: "Generation, transmission and distribution companies (GenCos, TCN, DisCos) and metering service providers.",
    key_requirements: [
      "Secure Industrial Control Systems (ICS) and SCADA infrastructure",
      "Segment operational technology (OT) networks from IT/corporate networks",
      "Report cyber incidents affecting grid operations to NERC",
      "Protect smart meter and customer billing data",
      "Maintain redundancy and incident recovery plans for critical grid systems"
    ],
    compliance_checklist: [
      "Confirm OT/SCADA networks are segmented from corporate IT networks",
      "Inventory and patch-manage all ICS/SCADA endpoints",
      "Document the NERC grid-incident reporting procedure",
      "Encrypt and access-control smart meter and billing data",
      "Test failover/recovery plans for critical grid control systems"
    ],
    related_regulations: ["ndpa-2023"],
    resources: ["https://nerc.gov.ng/"]
  },
  {
    id: "sec-008",
    name: "SEC Nigeria Cybersecurity & Data Protection Framework for Capital Market Operators",
    type: "cybersecurity",
    issuing_body: "Securities and Exchange Commission (SEC) Nigeria",
    effective_date: "2021-05-01",
    last_amended: "2023-02-18",
    sectors: ["fintech", "banking"],
    impact_score: 3,
    who_affected: "Stockbrokers, capital market operators, fund/portfolio managers, and digital investment platforms registered with SEC Nigeria.",
    key_requirements: [
      "Implement a documented cybersecurity risk management framework",
      "Protect investor personal and transactional data",
      "Report cyber incidents to SEC within the specified timeframe",
      "Conduct periodic vulnerability assessments of trading platforms",
      "Maintain an auditable trail of all investor transactions"
    ],
    compliance_checklist: [
      "Publish an internal cybersecurity risk management framework",
      "Encrypt and access-control investor personal/transaction data",
      "Document the SEC cyber-incident reporting timeline",
      "Schedule vulnerability assessments of trading/investment platforms",
      "Confirm transaction audit trails are complete and tamper-evident"
    ],
    related_regulations: ["cbn-003", "ndpa-2023"],
    resources: ["https://sec.gov.ng/"]
  },
  {
    id: "health-009",
    name: "Federal Ministry of Health Data Protection Guidelines for the Health Sector",
    type: "data-protection",
    issuing_body: "Federal Ministry of Health & Social Welfare",
    effective_date: "2020-11-01",
    last_amended: "2023-07-01",
    sectors: ["healthcare"],
    impact_score: 4,
    who_affected: "Hospitals, HMOs, telemedicine platforms, laboratories, and any organization processing patient health records.",
    key_requirements: [
      "Protect patient health records with strict access controls",
      "Obtain informed consent before sharing patient data with third parties",
      "Encrypt electronic health records (EHR) at rest and in transit",
      "Maintain audit logs of all access to patient records",
      "Report health data breaches to the appropriate health authority and the NDPC"
    ],
    compliance_checklist: [
      "Apply role-based access control to EHR/patient record systems",
      "Confirm patient consent workflows meet informed-consent standards",
      "Verify EHR encryption at rest and in transit",
      "Enable and review audit logs for patient record access",
      "Document the dual health-authority/NDPC breach reporting path"
    ],
    related_regulations: ["ndpa-2023"],
    resources: ["https://health.gov.ng/"]
  }
];
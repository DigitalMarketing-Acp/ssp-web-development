// Editable content for the Careers page. Update this file only; no component changes needed.
// Empty strings / empty arrays hide the related UI automatically.

const u = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`

// Stock photos for now. Swap in real SSP team/office photos when available.
export const careersMedia = {
  heroImage: u('photo-1522071820081-009f0129c71c'),
  officeImage: `${(import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/'}images/team-support.jpg`,
  internshipImage: u('photo-1521737604893-d14cc237f11d'),
  learningImage: u('photo-1531482615713-2afd69097998'),
  collage: [
    u('photo-1552664730-d307ca884978'),
    u('photo-1556761175-5973dc0f32e7'),
    u('photo-1600880292089-90a7e086ee0c'),
    u('photo-1519494026892-80bbd2d6fd0d'),
  ],
  /** Video URL for "Life at SSP" (mp4, or YouTube/Vimeo URL). Leave '' to hide the play button. */
  lifeVideoUrl: '',
}

/** Employee referral link (form/ATS). Leave '' to hide the referral callout. */
export const referralLink = ''

export type Job = {
  id: string
  title: string
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Internship'
  location: string
  remote: boolean
  datePosted: string // YYYY-MM-DD
  summary: string
  /** Number of open positions (optional). */
  openings?: number
  /** Application link (ATS / mailto). Leave '' to hide the Apply button. */
  applyUrl: string
}

// Open roles. Locations marked "placeholder" still need to be confirmed.
export const jobs: Job[] = [
  {
    id: 'ar-caller-fresher',
    title: 'AR Caller - Fresher',
    type: 'Full-time',
    location: 'Coimbatore, India', // assumed: confirm location
    remote: false,
    openings: 3,
    datePosted: '2026-11-18',
    summary: `An AR Caller is responsible for following up with insurance companies and patients to ensure timely reimbursement of outstanding medical claims. The role involves reviewing claim denials, resolving billing issues, and maintaining accurate documentation to support revenue cycle operations.

Key Responsibilities
• Make outbound calls to insurance companies regarding unpaid or denied claims
• Verify claim status and identify reasons for denials or delays
• Work on denied claims and initiate appeals when necessary
• Ensure accurate documentation of call details in the billing system
• Follow up on outstanding accounts receivable balances
• Coordinate with internal billing and coding teams to resolve discrepancies
• Meet daily and monthly productivity targets
• Maintain HIPAA compliance and patient data confidentiality

Required Skills
• Good communication and negotiation skills
• Basic knowledge of US healthcare insurance process
• Understanding of medical billing and coding concepts
• Familiarity with denial management and claim processing
• Ability to work on aging reports and AR reports
• Good typing and documentation skills`,
    applyUrl: 'mailto:info@solidstatepractice.com?subject=Application%3A%20AR%20Caller%20(Fresher)',
  },
  {
    id: 'ai-engineer',
    title: 'AI Engineer',
    type: 'Full-time',
    location: 'Coimbatore, India', // placeholder: confirm location
    remote: false,
    openings: 2,
    datePosted: '2026-11-18',
    summary: `We’re looking for an AI Engineer to build, deploy, and maintain AI features in production. You’ll work with product, software, and data teams to define what success looks like, choose an approach, and measure how well it works. Projects may include document search, conversational assistants, workflow automation, and predictive models.

What you’ll do
• Build AI features and integrate them into applications through APIs and backend services
• Develop large language model (LLM) workflows, including retrieval-augmented generation (RAG) where applications need to answer from company documents or other trusted sources
• Prepare data and build evaluation datasets to test model outputs against real user scenarios
• Deploy and monitor AI services, tracking output quality, latency, reliability, and cost
• Investigate failures such as incorrect answers or poor retrieval, and measure whether fixes improve results
• Work with product and engineering teams to define requirements and apply data privacy and security controls

What you’ll bring
• Strong Python skills and experience building APIs, backend services, or data pipelines
• Hands-on experience building AI or machine learning applications using model APIs or frameworks such as PyTorch or scikit-learn
• Understanding of how to evaluate model performance, analyze errors, and communicate trade-offs
• Familiarity with SQL, Git, automated testing, and cloud deployment
• Ability to explain technical decisions to both technical and nontechnical colleagues

Nice to have
• Experience with embeddings, vector search, or RAG in production
• Familiarity with Docker, CI/CD, model monitoring, or LLM evaluation tools
• Experience comparing hosted and open-source models for a real product requirement`,
    applyUrl: 'mailto:info@solidstatepractice.com?subject=Application%3A%20AI%20Engineer',
  },
  {
    id: 'data-engineer',
    title: 'Data Engineer',
    type: 'Full-time',
    location: 'Coimbatore, India', // placeholder: confirm location
    remote: false,
    openings: 1,
    datePosted: '2026-11-18',
    summary: `We’re looking for a Data Engineer to build and maintain reliable data pipelines and datasets for reporting, analytics, and machine learning. You’ll work with analysts, data scientists, and software engineers to turn raw data from applications, databases, and APIs into trusted datasets.

Key responsibilities
• Build, test, and maintain ETL and ELT pipelines that ingest and transform data from multiple sources
• Design and maintain data models and tables for analytics and reporting
• Set up pipeline schedules, manage dependencies, and troubleshoot failures, delays, and schema changes
• Implement data quality checks for completeness, accuracy, and freshness
• Optimize SQL queries, data storage, and processing jobs for performance and cost
• Document datasets and transformation logic, and apply data access and privacy controls

Required qualifications
• Strong SQL skills and experience using Python or another programming language for data processing
• Hands-on experience building and supporting production data pipelines
• Understanding of relational databases, data modeling, and data warehousing concepts
• Experience with a cloud data warehouse or lakehouse platform such as Snowflake, BigQuery, Redshift, or Databricks
• Familiarity with Git, automated testing, and version-controlled deployment workflows
• Ability to translate reporting and analytics needs into dependable datasets

Nice to have
• Experience with orchestration and transformation tools such as Airflow, Dagster, or dbt
• Experience with distributed processing or streaming tools such as Spark or Kafka
• Familiarity with data catalogs, lineage, or change data capture`,
    applyUrl: 'mailto:info@solidstatepractice.com?subject=Application%3A%20Data%20Engineer',
  },
  {
    id: 'architect',
    title: 'Architect',
    type: 'Full-time',
    location: 'Bangalore, India',
    remote: false,
    openings: 1,
    datePosted: '2026-11-18',
    summary: `Senior Architect, Healthcare Facilities Design
Company: SSP, supporting AlignedCardio’s U.S. healthcare facilities
Location: Bangalore, India
Employment: Full-time, on-site or hybrid per SSP policy

About the role
SSP is building an in-house design team to support the construction and renovation of U.S. healthcare facilities, including clinics, PET/CT imaging centers, ambulatory surgical centers (ASCs), and cardiac catheterization labs. As the Senior Architect, you’ll lead design work from early concept through construction documentation and coordinate directly with U.S. project teams.

Key responsibilities
• Turn existing floor plans and early concepts into space plans, architectural drawings, and complete construction document sets
• Use AutoCAD and Revit to develop drawings, BIM models, and 3D renderings for stakeholder reviews
• Coordinate mechanical, electrical, and plumbing (MEP) layouts with equipment, HVAC, and data infrastructure requirements
• Research and apply relevant U.S. building codes, accessibility requirements under the Americans with Disabilities Act (ADA), and local life-safety requirements
• Work directly with U.S. project teams, contractors, and equipment vendors. Partner with licensed U.S. architects and engineers of record, who handle final review, permitting, and stamping

Required qualifications
• 7+ years of professional experience in architectural design and documentation
• Strong proficiency in AutoCAD and Revit/BIM, with experience producing complete construction document sets
• Working knowledge of U.S. building codes, ADA, and life-safety requirements, or demonstrated ability to research and apply them quickly
• Strong spoken and written English and the ability to manage design projects independently

Preferred qualifications
• Experience designing healthcare facilities such as medical offices, imaging centers, ASCs, or hospitals
• Experience working directly with U.S. clients, contractors, or architecture firms
• Experience mentoring junior designers or CAD staff

The role starts as a senior individual contributor, with the opportunity to build and lead a small design team as project volume grows.`,
    applyUrl: 'mailto:info@solidstatepractice.com?subject=Application%3A%20Architect',
  },
  {
    id: 'ep-device',
    title: 'EP Device Specialist',
    type: 'Full-time',
    location: 'Coimbatore, India', // placeholder: confirm location
    remote: false,
    openings: 2,
    datePosted: '2026-11-18',
    summary: `The EP Device Specialist supports the Electrophysiology (EP) team by reviewing remote transmissions from pacemakers, implantable cardioverter-defibrillators (ICDs), cardiac resynchronization therapy (CRT) devices, and implantable loop recorders. You’ll triage alerts, document findings, and escalate clinically significant events to physicians and advanced practice providers.

Key responsibilities
• Review scheduled and unscheduled device transmissions and prioritize alerts using established clinical protocols
• Recognize and escalate significant findings, including arrhythmias, device shocks, lead integrity concerns, battery alerts, and device malfunctions
• Document findings and follow-up actions in the electronic medical record and remote monitoring platform. Prepare summaries for clinician review
• Communicate with patients under physician-directed protocols and coordinate follow-up appointments, device interrogations, and testing as indicated
• Educate patients on remote monitoring, help troubleshoot connectivity issues, and support enrollment
• Manage device clinic work queues, meet review turnaround targets, and coordinate with device manufacturers on technical issues and advisories
• Maintain accurate records that support privacy, billing, and documentation requirements

Required qualifications
• Clinical background as an RN, LPN, Cardiovascular Technologist, or Cardiac Device Technician, or equivalent clinical experience
• At least 2 years of experience in cardiac electrophysiology, cardiac device management, or cardiovascular services
• Experience interpreting cardiac rhythm strips and recognizing arrhythmias and urgent device findings
• Working knowledge of pacemakers, ICDs, CRT devices, and implantable loop recorders
• Proficiency with electronic medical records and remote monitoring platforms
• Strong communication and organizational skills, with the ability to manage a high volume of transmissions accurately

Preferred qualifications
• Certified Cardiac Device Specialist (CCDS) or other relevant International Board of Heart Rhythm Examiners (IBHRE) certification or eligibility
• Experience in an electrophysiology practice or cardiac device clinic
• Familiarity with remote monitoring systems from Medtronic, Abbott, Boston Scientific, or Biotronik`,
    applyUrl: 'mailto:info@solidstatepractice.com?subject=Application%3A%20EP%20Device%20Specialist',
  },
  {
    id: 'patient-caller',
    title: 'Patient Caller',
    type: 'Full-time',
    location: 'Coimbatore, India', // placeholder: confirm location
    remote: false,
    openings: 5,
    datePosted: '2026-11-18',
    summary: `We’re looking for a Patient Caller to join our Revenue Cycle Management (RCM) team. You’ll speak with patients about outstanding medical balances, explain what they owe and why, and help them make payments or set up payment plans. This role follows U.S. shifts.

Key responsibilities
• Make outbound calls and handle inbound calls about patient balances and billing questions
• Explain billing statements, insurance payments, patient responsibility, and available payment options in plain language
• Collect payments securely using approved methods, set up payment plans within company policy, and follow up on payment commitments
• Verify patient and insurance information as needed and document each interaction accurately in the billing system
• Coordinate with billing and insurance teams to resolve account issues and escalate complex inquiries
• Protect patient information in accordance with HIPAA requirements and meet call quality, productivity, and collections targets

Qualifications
• Bachelor’s degree or equivalent qualification
• 1–3 years of experience in medical billing, patient collections, customer service, or RCM. Fresh graduates with strong communication skills may also be considered based on business needs
• Excellent spoken and written English, active listening skills, and the ability to handle sensitive billing conversations with empathy
• Basic knowledge of medical billing and insurance terminology, plus comfort using computers, email, and billing software

Preferred experience
• Experience in U.S. healthcare RCM, patient collections, or self-pay collections
• Familiarity with insurance verification, Explanation of Benefits (EOB) statements, copays, deductibles, and coinsurance
• Experience with medical billing, practice management, or customer relationship management systems`,
    applyUrl: 'mailto:info@solidstatepractice.com?subject=Application%3A%20Patient%20Caller',
  },
  {
    id: 'authorization',
    title: 'Authorization Specialist',
    type: 'Full-time',
    location: 'Coimbatore, India', // placeholder: confirm location
    remote: false,
    openings: 4,
    datePosted: '2026-11-18',
    summary: `We’re looking for an Authorization Specialist to join our U.S. healthcare Revenue Cycle Management (RCM) team. You’ll verify insurance coverage, determine whether prior authorization is required, and work with payers and clinical teams to obtain approvals before scheduled services.

Key responsibilities
• Verify patient eligibility and benefits, and confirm prior authorization and referral requirements for scheduled procedures, diagnostic tests, and treatments
• Submit authorization requests through payer portals, phone, or fax. Include the required clinical documentation and procedure and diagnosis codes supplied by the care team
• Track pending requests, follow up with payers, and prioritize cases based on service dates and urgency
• Verify that approvals match the requested service, provider, location, and dates. Record authorization numbers and any limits in the patient’s account
• Resolve incomplete or rejected submissions, flag delays or denials to scheduling and clinical teams, and coordinate next steps when an appeal or peer-to-peer review is needed
• Maintain accurate records in the electronic health record (EHR) or practice management system and safeguard patient information in accordance with HIPAA and company policy

Required qualifications
• Experience in medical prior authorization, insurance verification, patient access, or healthcare RCM
• Familiarity with U.S. health insurance terminology, payer portals, and prior authorization workflows
• Ability to read clinical documentation and recognize common CPT, HCPCS, and ICD-10 codes
• Strong spoken and written English, attention to detail, and the ability to manage multiple requests and deadlines

Preferred qualifications
• Experience obtaining authorizations for imaging, outpatient procedures, or specialty care
• Experience tracking denials and coordinating appeals or peer-to-peer reviews`,
    applyUrl: 'mailto:info@solidstatepractice.com?subject=Application%3A%20Authorization%20Specialist',
  },
  {
    id: 'director',
    title: 'Director',
    type: 'Full-time',
    location: 'Coimbatore, India', // placeholder: confirm location
    remote: false,
    openings: 1,
    datePosted: '2026-11-18',
    summary: `Lead teams and strategy, and drive operational excellence across Solid State Practice’s healthcare operations and technology services.

Interested? Send your resume to info@solidstatepractice.com and our HR team will get in touch.`,
    applyUrl: 'mailto:info@solidstatepractice.com?subject=Application%3A%20Director',
  },
  {
    id: 'it-support-engineer',
    title: 'IT Support Engineer',
    type: 'Full-time',
    location: 'Coimbatore, India', // placeholder: confirm location
    remote: false,
    openings: 3,
    datePosted: '2026-11-18',
    summary: `Experience
• 1 to 3 years in IT support / service desk

Skills
• Windows 10/11 and macOS support
• Active Directory, password reset, user onboarding and offboarding
• Microsoft 365 support, including Outlook and Teams
• Ticketing tools such as ServiceNow, Jira, Freshservice, or Zendesk
• Remote support tools such as TeamViewer and AnyDesk
• Hardware and printer troubleshooting
• Networking basics: TCP/IP, DNS, DHCP, VPN, and MFA
• OS imaging and ITIL basics

L2 extras
• Intune, Autopilot, and SCCM
• Group Policy
• PowerShell basics
• Patching

Certifications (preferred)
• CompTIA A+ and CompTIA Network+
• Microsoft MS-900 and MD-102
• Google IT Support Certificate
• ITIL 4 Foundation`,
    applyUrl: 'mailto:info@solidstatepractice.com?subject=Application%3A%20IT%20Support%20Engineer',
  },
  {
    id: 'system-administrator',
    title: 'System Administrator',
    type: 'Full-time',
    location: 'Coimbatore, India', // placeholder: confirm location
    remote: false,
    openings: 1,
    datePosted: '2026-11-18',
    summary: `Experience
• 2 to 4 years in systems administration

Skills
• Windows Server, Active Directory, Group Policy, DNS, and DHCP
• Entra ID (Azure AD), Exchange Online, Microsoft 365 admin, and Intune
• Linux basics
• VMware / Hyper-V
• Backup and restore, patch management, and monitoring tools
• PowerShell scripting
• Firewall and VPN basics
• Documentation

Network skills
• TCP/IP, subnetting, VLAN, DHCP, and DNS
• Switching and routing
• Wi-Fi (access points, SSID)
• Firewall rules, NAT, and port forwarding
• VPN (IPsec, site-to-site, client VPN)
• Network troubleshooting and Wireshark
• Ubiquiti UniFi, Cisco, Meraki, Fortinet, and SonicWall

Certifications
• Microsoft AZ-104, MS-102, SC-300, MD-102, and AZ-900
• CompTIA Server+, Security+, and Linux+
• RHCSA
• VMware VCP
• ITIL 4 Foundation

Must have
• Hands-on experience plus at least one relevant certification
• Good communication skills

Shift
• US working hours (night shift in IST, approx. 6:30 PM to 3:30 AM, aligned to US Eastern time)
• Rotational shifts may also apply based on business operations
• Candidates must be comfortable with this shift and with rotational timings when required`,
    applyUrl: 'mailto:info@solidstatepractice.com?subject=Application%3A%20System%20Administrator',
  },
]

export const internshipTracks = [
  'Revenue Cycle Management',
  'Data & Analytics',
  'Automation & AI',
  'Client Operations',
]
export const internshipBenefits = ['Dedicated mentor', 'Hands-on projects', 'Path to full-time']

/** Only add awards you have verified. Empty list hides the section. */
export const awards: { image: string; title: string; description: string }[] = []

/** Only add real, approved employee stories. Empty list hides the section. */
export const employeeStories: {
  name: string
  role: string
  poster: string
  videoUrl: string
}[] = []

export const paths = [
  {
    title: 'Early Careers',
    description: 'Graduates and freshers starting a career in healthcare operations.',
    image: u('photo-1523240795612-9a054b0db644'),
  },
  {
    title: 'Experienced Professionals',
    description: 'Bring your expertise and help shape how practices run.',
    image: u('photo-1573164713714-d95e436ab8d6'),
  },
  {
    title: 'Alumni',
    description: 'Former teammates are always welcome to reconnect.',
    image: u('photo-1515187029135-18ee286d815b'),
  },
]

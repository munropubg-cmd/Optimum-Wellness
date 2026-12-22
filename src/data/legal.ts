/**
 * Legal and compliance pages, adapted closely from the client group's reference site (feelmoryu.com, built to current
 * LegitScript rules) with Optimum Wellness details. The reference's "Cancellation after prescription but before shipment"
 * section is deliberately left out. Inline links use [label](/path). Have counsel review before publication.
 */

export type Block =
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "defs"; items: { term: string; text: string }[]; numbered?: boolean }
  | { type: "notice"; text: string }
  | { type: "subhead"; text: string };

export type Section = { title: string; blocks: Block[] };

export type LegalDoc = {
  slug: string;
  title: string;
  navLabel: string;
  updated: string;
  intro?: Block[];
  sections: Section[];
};

const UPDATED = "December 22, 2026";
const BRAND = "Optimum Wellness";
/** Where "contact us" points throughout. */
const CONTACT = "[our Contact page](/contact), ask@optimumwellness.net or (408) 4-HEALTH";
const ADDRESS = "30 N Gould St Ste R, Sheridan, WY 82801";
const SERVICES = "weight management, peptide wellness, hormone therapy (HRT), hair loss, skincare and sexual health programs";
const PROVIDER = "Elite Care Health (mayur@elite-care.health, 813-755-6652)";
const PHARMACY = "Rx Ave Health (info@rxave.health, 321-421-7620)";

/* ------------------------------------------------------------------ */
/* Privacy Policy                                                      */
/* ------------------------------------------------------------------ */

const privacy: LegalDoc = {
  slug: "privacy-policy",
  title: "Privacy Policy",
  navLabel: "Privacy Policy",
  updated: UPDATED,
  intro: [
    {
      type: "p",
      text: `This Privacy Policy describes how ${BRAND} ("${BRAND}," "we," "us," "our") collects, uses and protects information you provide when using our website and telehealth services ("Services"). By using the Services, you agree to the practices described here. For our full HIPAA Notice of Privacy Practices, which covers how we handle your Protected Health Information (PHI), see our [HIPAA Notice](/hipaa-notice).`,
    },
  ],
  sections: [
    { title: "Who we are", blocks: [{ type: "p", text: `${BRAND}, ${ADDRESS}. Contact: ${CONTACT}.` }] },
    {
      title: "Information we collect",
      blocks: [
        { type: "subhead", text: "Information you provide:" },
        {
          type: "list",
          items: [
            "Name, email address, phone number and date of birth",
            "Mailing address (for medication shipments)",
            "Health history, current medications, allergies and health goals provided in your intake form",
            "Lab results, when lab work is ordered by a Provider",
            "Consultation notes and communications with affiliated Providers",
            "Payment information (processed by our PCI-compliant payment processor; we do not store raw card data)",
          ],
        },
        { type: "subhead", text: "Information collected automatically:" },
        {
          type: "list",
          items: [
            "IP address, browser type and device information",
            "Pages visited and time spent on the site",
            "Referring URLs",
            "Cookies and similar tracking technologies (see Section 7)",
          ],
        },
      ],
    },
    {
      title: "How we use your information",
      blocks: [
        { type: "p", text: "We use your information to:" },
        {
          type: "list",
          items: [
            "Facilitate your intake, Provider consultation, lab orders and treatment workflow",
            "Process enrollment and billing",
            "Communicate with you about your account, orders and care coordination",
            "Send appointment reminders, health updates and service-related messages",
            "Improve our platform, services and patient experience",
            "Comply with legal obligations and respond to regulatory inquiries",
            "Prevent fraud and protect the security of our platform",
          ],
        },
      ],
    },
    {
      title: "Health information and HIPAA",
      blocks: [
        {
          type: "p",
          text: `Because ${BRAND} facilitates telehealth services involving Protected Health Information (PHI), we operate in compliance with the Health Insurance Portability and Accountability Act (HIPAA). Your health information is:`,
        },
        {
          type: "list",
          items: [
            "Shared with affiliated licensed Providers only as necessary to deliver your care",
            "Stored on HIPAA-compliant platforms with encryption at rest and in transit",
            "Accessible to third-party service providers only under written Business Associate Agreements (BAAs)",
          ],
        },
        {
          type: "p",
          text: "For your full rights as a patient, including the right to access, amend or restrict use of your PHI, see our [HIPAA Notice of Privacy Practices](/hipaa-notice).",
        },
      ],
    },
    {
      title: "Third-party service providers",
      blocks: [
        { type: "p", text: "We share your information with the following third parties who assist in operating our services:" },
        {
          type: "defs",
          items: [
            { term: "Payment processor", text: "Payment processing. Data shared: name, email, billing address, payment method." },
            { term: "Elite Care Health", text: "Independent physician group. Clinical review and care. Data shared: intake, health history and communications needed for your care." },
            { term: "Rx Ave Health", text: "Licensed U.S. pharmacy. Medication fulfillment. Data shared: name, address, prescription details." },
          ],
        },
        {
          type: "p",
          text: "All third parties with access to PHI are bound by BAAs or equivalent data protection agreements. We do not sell your personal information to any third party.",
        },
      ],
    },
    {
      title: "SMS and email communications",
      blocks: [
        {
          type: "p",
          text: `By providing your phone number and checking the SMS consent box during enrollment, you consent to receive text messages from ${BRAND} related to your account, appointments, health updates and service.`,
        },
        { type: "p", text: "To opt out of SMS: reply STOP to any message. Standard message and data rates may apply." },
        {
          type: "p",
          text: 'To opt out of marketing emails: click "Unsubscribe" in any marketing email. Transactional messages (billing, appointment confirmations) may still be sent as necessary to manage your account.',
        },
      ],
    },
    {
      title: "Cookies and analytics",
      blocks: [
        { type: "p", text: "We use cookies and similar technologies to:" },
        { type: "list", items: ["Understand how patients use our site (via analytics tools)", "Improve site performance and personalization"] },
        { type: "p", text: "You can disable cookies in your browser settings, though some features may not function properly." },
      ],
    },
    {
      title: "Your rights",
      blocks: [
        { type: "p", text: "You have the right to:" },
        {
          type: "list",
          items: [
            "Access the personal information we hold about you",
            "Correct inaccurate information",
            "Request deletion of your personal data (subject to legal retention requirements)",
            "Opt out of SMS and marketing email communications",
            "Receive a copy of your data in a portable format upon request",
          ],
        },
        { type: "p", text: `To exercise any of these rights, contact us through ${CONTACT}. We will respond within 30 days.` },
      ],
    },
    {
      title: "Data security",
      blocks: [
        { type: "p", text: "We implement administrative, physical and technical safeguards to protect your information, including:" },
        {
          type: "list",
          items: [
            "TLS encryption for all data in transit",
            "Encrypted storage for PHI and payment data",
            "Access controls limiting data access to authorized personnel",
            "Regular security reviews and vendor assessments",
          ],
        },
        { type: "p", text: `No system is 100% secure. If you believe your information has been compromised, contact us immediately through ${CONTACT}.` },
      ],
    },
    {
      title: "Data retention",
      blocks: [
        {
          type: "p",
          text: "We retain personal information for as long as your account is active and for a minimum of seven (7) years after your last interaction with our Services, as required by applicable healthcare recordkeeping laws. Payment records are retained as required by applicable financial regulations.",
        },
      ],
    },
    {
      title: "Children",
      blocks: [
        {
          type: "p",
          text: "Our Services are not directed at anyone under the age of 18. We do not knowingly collect personal information from minors. If we learn that a minor has submitted information, we will delete it promptly.",
        },
      ],
    },
    {
      title: "Data breach notification",
      blocks: [
        {
          type: "p",
          text: "In the event of a security breach involving your personal information or PHI, we will notify affected individuals without unreasonable delay and in accordance with applicable federal and state breach notification laws, including HIPAA's Breach Notification Rule.",
        },
      ],
    },
    {
      title: "Governing law and dispute resolution",
      blocks: [
        {
          type: "p",
          text: `This Privacy Policy is governed by the laws of the state in which ${BRAND} maintains its principal place of business. Any dispute arising out of or relating to this policy shall be resolved by binding arbitration under the American Arbitration Association's Consumer Arbitration Rules. You waive your right to participate in class action litigation.`,
        },
      ],
    },
    {
      title: "Changes to this policy",
      blocks: [
        {
          type: "p",
          text: 'We may update this Privacy Policy from time to time. When we do, we will update the "Last updated" date above. If changes are material, we will notify you by email. Continued use of the Services after changes take effect constitutes your acceptance of the revised policy.',
        },
      ],
    },
    { title: "Contact", blocks: [{ type: "p", text: `${BRAND}, ${ADDRESS}. Contact: ${CONTACT}.` }] },
  ],
};

/* ------------------------------------------------------------------ */
/* Terms of Service                                                    */
/* ------------------------------------------------------------------ */

const terms: LegalDoc = {
  slug: "terms-of-service",
  title: "Terms of Service",
  navLabel: "Terms of Service",
  updated: UPDATED,
  intro: [
    {
      type: "p",
      text: `These Terms of Service ("Terms") govern your use of the ${BRAND} website and telehealth services and any associated applications or communications ("Services"). By accessing the Services, creating an account, submitting an intake form or enrolling in a service, you agree to these Terms. If you do not agree, do not use the Services.`,
    },
  ],
  sections: [
    {
      title: `About ${BRAND}`,
      blocks: [
        {
          type: "p",
          text: `${BRAND} ("${BRAND}," "we," "us," "our") is a healthcare technology company. We connect patients with independent, licensed healthcare providers ("Providers") who offer telehealth consultations and provider-guided telehealth care, including ${SERVICES}.`,
        },
        {
          type: "p",
          text: `${BRAND} is a technology platform. ${BRAND} is not a licensed medical provider, pharmacy or pharmaceutical manufacturer. Clinical decisions, including whether to prescribe a medication and at what dosage, are made solely by independent licensed Providers. Clinical care is provided by ${PROVIDER}. Pharmacy services and prescription fulfillment are provided by ${PHARMACY}.`,
        },
      ],
    },
    {
      title: "Eligibility",
      blocks: [
        { type: "p", text: "To use the Services, you must:" },
        {
          type: "list",
          items: [
            "Be at least 18 years of age",
            `Be a resident of the United States in a state where ${BRAND}'s affiliated Providers are licensed to practice`,
            "Have the legal capacity to enter into a binding agreement",
            "Not be prohibited from receiving telehealth services under applicable law",
          ],
        },
        {
          type: "p",
          text: "By using the Services, you represent that you meet these eligibility requirements. We reserve the right to terminate accounts that do not meet eligibility criteria.",
        },
      ],
    },
    {
      title: "How it works",
      blocks: [
        {
          type: "defs",
          numbered: true,
          items: [
            { term: "Intake", text: "You begin the secure online intake form." },
            { term: "Medical intake", text: "You complete a medical intake form providing your health history, medications, goals and other relevant information." },
            { term: "Pre-qualification", text: "Based on your intake responses, you are shown whether you appear to pre-qualify for care." },
            { term: "Service payment", text: "If you appear eligible, you may review the available service terms before deciding whether to proceed." },
            {
              term: "Provider review",
              text: "Your intake is sent to a licensed Provider for medical review. The Provider determines, in their sole clinical judgment, whether treatment, and any lab work, is appropriate. Prescriptions are not guaranteed.",
            },
            {
              term: "Prescription and fulfillment",
              text: "If the Provider approves treatment, the prescription is sent to Rx Ave Health, a licensed U.S. pharmacy, which fulfills and ships the approved treatment directly to you as part of your service.",
            },
            { term: "Ongoing support", text: `You receive ongoing Provider support, messaging and care coordination through ${BRAND} during your service period.` },
            { term: "Follow-up check-ins", text: "You complete follow-up check-ins before additional treatment may be approved." },
          ],
        },
        { type: "p", text: `${BRAND} does not make prescribing decisions. All prescribing decisions are made by licensed Providers based on their independent medical judgment.` },
      ],
    },
    {
      title: "No guaranteed outcomes",
      blocks: [
        { type: "p", text: "Individual experiences vary. No specific health outcome, symptom change or body-composition change is guaranteed." },
        {
          type: "p",
          text: "No prescription is guaranteed as a result of completing an intake or enrolling in a service. If a Provider determines that a treatment is not appropriate for you, you will not receive a prescription, and refund eligibility will be governed by our [Cancellation & Refund Policy](/cancellation-refund-policy).",
        },
        {
          type: "p",
          text: `Statements about treatments available through ${BRAND} have not been evaluated by the Food and Drug Administration. These services are not intended to diagnose, treat, cure or prevent any disease.`,
        },
      ],
    },
    {
      title: "Services and billing",
      blocks: [
        {
          type: "p",
          text: `${BRAND}'s Services may include medical review, provider review, lab work when ordered by a Provider, care coordination and treatment fulfillment if treatment is approved by a licensed Provider. You are not purchasing medications or products separately. By enrolling:`,
        },
        {
          type: "list",
          items: [
            `You authorize ${BRAND} to charge your payment method only for fees clearly disclosed before you approve payment.`,
            "Any refund eligibility is governed by the terms displayed before purchase and our [Cancellation & Refund Policy](/cancellation-refund-policy).",
            "You are responsible for maintaining accurate payment information.",
            "Prices are subject to change with reasonable advance notice.",
          ],
        },
      ],
    },
    {
      title: "Cancellation",
      blocks: [
        { type: "p", text: `You may request cancellation at any time through ${CONTACT}, with your full name and the email address on file.` },
        {
          type: "p",
          text: "For complete details on refund eligibility, medication return policy and billing disputes, see our [Cancellation & Refund Policy](/cancellation-refund-policy).",
        },
      ],
    },
    {
      title: "Your responsibilities",
      blocks: [
        { type: "p", text: "You agree to:" },
        {
          type: "list",
          items: [
            "Provide accurate and complete health information in your intake form and during consultations. Withholding or misrepresenting health information may result in inappropriate clinical recommendations and is your sole responsibility.",
            "Use the Services only for your own care.",
            "Not share your account credentials.",
            "Not use the Services if you are experiencing a medical emergency (call 911 or go to your nearest emergency room).",
            "Comply with all applicable laws and the instructions of your treating Provider.",
          ],
        },
      ],
    },
    {
      title: "Medical disclaimer and emergency notice",
      blocks: [
        {
          type: "notice",
          text: `${BRAND}'s Services are not for medical emergencies. If you are experiencing a medical emergency, including chest pain, difficulty breathing, stroke symptoms, severe bleeding or thoughts of harming yourself or others, call 911 immediately or go to the nearest emergency room.`,
        },
        { type: "p", text: `${BRAND} does not provide primary care, emergency care or urgent care services.` },
      ],
    },
    {
      title: "Intellectual property",
      blocks: [
        {
          type: "p",
          text: `All content, trademarks, designs, software, workflows and materials provided through the Services are owned by or licensed to ${BRAND} and are protected by applicable intellectual property laws. You may not reproduce, distribute or create derivative works without our written permission.`,
        },
      ],
    },
    {
      title: "Limitation of liability",
      blocks: [
        {
          type: "p",
          text: `To the fullest extent permitted by applicable law, ${BRAND}, its officers, directors, employees, affiliated Providers, pharmacy partners and technology vendors shall not be liable for:`,
        },
        {
          type: "list",
          items: [
            "Any indirect, incidental, special, consequential or punitive damages",
            "Loss of data, revenue, profits or goodwill",
            "Outcomes related to Provider clinical decisions, pharmacy preparation or treatment outcomes",
            "Technical failures, delays or service interruptions",
          ],
        },
        {
          type: "p",
          text: `Our total liability for any claim arising out of or relating to these Terms or the Services shall not exceed the amount you paid to ${BRAND} in the three (3) months preceding the claim.`,
        },
      ],
    },
    {
      title: "Indemnification",
      blocks: [
        {
          type: "p",
          text: `You agree to indemnify, defend and hold harmless ${BRAND}, its officers, directors, employees, affiliated Providers and pharmacy partners from and against any claims, liabilities, damages or expenses (including reasonable attorneys' fees) arising from: (a) your use of the Services; (b) your violation of these Terms; (c) inaccurate or incomplete health information you provided; or (d) your violation of any applicable law.`,
        },
      ],
    },
    {
      title: "Governing law and dispute resolution",
      blocks: [
        {
          type: "p",
          text: `These Terms are governed by the laws of the state in which ${BRAND} maintains its principal place of business, without regard to conflict of law principles. You agree that any dispute arising out of or relating to these Terms or the Services shall be resolved by binding arbitration administered by the American Arbitration Association (AAA) under its Consumer Arbitration Rules.`,
        },
        {
          type: "p",
          text: `You waive your right to participate in a class action lawsuit or class-wide arbitration. You and ${BRAND} agree to bring claims only in your individual capacity.`,
        },
        {
          type: "p",
          text: "Nothing in this section prevents either party from seeking emergency injunctive relief in a court of competent jurisdiction to prevent irreparable harm.",
        },
      ],
    },
    {
      title: "Changes to these Terms",
      blocks: [
        {
          type: "p",
          text: 'We may update these Terms from time to time. When we do, we will update the "Last updated" date and notify you by email if the changes are material. Continued use of the Services after changes take effect constitutes your acceptance of the revised Terms.',
        },
      ],
    },
    { title: "Contact", blocks: [{ type: "p", text: `${BRAND}, ${ADDRESS}. Contact: ${CONTACT}.` }] },
  ],
};

/* ------------------------------------------------------------------ */
/* HIPAA Notice of Privacy Practices                                   */
/* ------------------------------------------------------------------ */

const hipaa: LegalDoc = {
  slug: "hipaa-notice",
  title: "HIPAA Notice of Privacy Practices",
  navLabel: "HIPAA Notice",
  updated: UPDATED,
  intro: [
    {
      type: "notice",
      text: "This Notice describes how medical information about you may be used and disclosed and how you can get access to this information. Please review it carefully.",
    },
  ],
  sections: [
    {
      title: "Who we are",
      blocks: [
        {
          type: "p",
          text: `${BRAND} ("${BRAND}," "we," "us," "our") is a healthcare technology company that facilitates access to licensed healthcare providers for telehealth consultations and provider-guided telehealth care. We are committed to protecting the privacy of our patients ("you," "your") and complying with the Health Insurance Portability and Accountability Act of 1996 (HIPAA) and applicable state privacy laws.`,
        },
        { type: "p", text: `Privacy Officer: contact us through ${CONTACT}.` },
      ],
    },
    {
      title: "Protected Health Information (PHI)",
      blocks: [
        {
          type: "p",
          text: '"Protected Health Information" (PHI) is individually identifiable health information that relates to your past, present or future physical or mental health, the provision of healthcare to you, or the payment for such care. PHI includes information in any form: written, electronic or oral.',
        },
        { type: "p", text: "We collect PHI that you provide, including:" },
        {
          type: "list",
          items: [
            "Name, date of birth, email address, phone number and mailing address",
            "Health history, current medications, allergies and lab reports",
            "Consultation notes and treatment plans created by affiliated Providers",
            "Payment information processed by the payment provider selected for the Services",
          ],
        },
      ],
    },
    {
      title: "How we use and disclose PHI",
      blocks: [
        { type: "p", text: "We use and disclose your PHI only as permitted or required by law. Primary uses include:" },
        {
          type: "defs",
          items: [
            { term: "Treatment", text: "Sharing your PHI with affiliated Providers to facilitate your consultations and care coordination." },
            { term: "Payment", text: "Sharing your PHI with payment processors and, where applicable, with payers, to process charges for services rendered." },
            { term: "Healthcare operations", text: "Using PHI for quality improvement, auditing, compliance monitoring and Provider credentialing activities." },
            {
              term: "Required by law",
              text: "Disclosing PHI when required by federal or state law, including to public health authorities, law enforcement (in limited circumstances) or the Department of Health and Human Services (HHS) for compliance investigations.",
            },
            {
              term: "Business Associates",
              text: "We may share PHI with vendors that support our operations, including patient communications and care coordination, subject to applicable legal and contractual safeguards.",
            },
          ],
        },
        { type: "p", text: "We do not sell your PHI. We do not use your PHI for marketing purposes without your separate written authorization." },
      ],
    },
    {
      title: "Your rights as a patient",
      blocks: [
        { type: "p", text: "You have the following rights regarding your PHI:" },
        {
          type: "defs",
          items: [
            {
              term: "Right to access",
              text: `You may request a copy of your PHI held by ${BRAND} or affiliated Providers. Requests will be fulfilled within 30 days. We may charge a reasonable fee for copies.`,
            },
            {
              term: "Right to amend",
              text: "If you believe PHI in your record is incorrect or incomplete, you may request an amendment. We may deny the request if we determine the record is accurate.",
            },
            {
              term: "Right to an accounting of disclosures",
              text: `You may request a list of disclosures of your PHI made by ${BRAND}, other than disclosures for treatment, payment or healthcare operations.`,
            },
            {
              term: "Right to request restrictions",
              text: "You may request restrictions on how we use or disclose your PHI. We are not always required to agree to your request, but we will consider it.",
            },
            { term: "Right to confidential communications", text: "You may request that we contact you in a specific way (for example, by email only) or at a specific location." },
            { term: "Right to receive this Notice", text: "You have the right to receive a paper copy of this Notice upon request." },
          ],
        },
        { type: "p", text: `To exercise any of these rights, contact our Privacy Officer through ${CONTACT}.` },
      ],
    },
    {
      title: "Data security",
      blocks: [
        {
          type: "p",
          text: "We use administrative, physical and technical safeguards designed to protect PHI from unauthorized access, use or disclosure, which may include:",
        },
        {
          type: "list",
          items: [
            "Safeguards for PHI during transmission and storage",
            "Access controls limiting PHI access to authorized personnel",
            "Audit logs tracking access to and modifications of PHI",
            "Appropriate agreements with service providers that handle PHI",
          ],
        },
      ],
    },
    {
      title: "Breach notification",
      blocks: [
        {
          type: "p",
          text: "In the event of a breach of unsecured PHI, we will notify affected individuals without unreasonable delay and within 60 days of discovery, as required by HIPAA's Breach Notification Rule. Notification will include a description of the breach, the types of information involved, steps you should take to protect yourself and steps we are taking to investigate and mitigate the breach.",
        },
      ],
    },
    {
      title: "Retention",
      blocks: [
        {
          type: "p",
          text: "We retain PHI for a minimum of seven (7) years from the date of service, or as otherwise required by applicable state law. When PHI is no longer needed, it is securely destroyed.",
        },
      ],
    },
    {
      title: "How to file a complaint",
      blocks: [
        { type: "p", text: "If you believe your privacy rights have been violated, you may file a complaint with:" },
        {
          type: "list",
          items: [
            `${BRAND} Privacy Officer: ${CONTACT}`,
            "U.S. Department of Health and Human Services, Office for Civil Rights: hhs.gov/hipaa/filing-a-complaint",
          ],
        },
        { type: "p", text: "You will not be retaliated against for filing a complaint." },
      ],
    },
    {
      title: "Changes to this Notice",
      blocks: [
        {
          type: "p",
          text: "We reserve the right to change the terms of this Notice at any time. Updated versions will be posted on this page and will apply to all PHI we maintain. If we make a material change, we will notify you by email.",
        },
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Telehealth Consent                                                  */
/* ------------------------------------------------------------------ */

const telehealth: LegalDoc = {
  slug: "telehealth-consent",
  title: "Telehealth Consent",
  navLabel: "Telehealth Consent",
  updated: UPDATED,
  intro: [{ type: "p", text: `Please read this Telehealth Consent carefully before beginning an intake or consultation through ${BRAND}.` }],
  sections: [
    {
      title: "Purpose and scope",
      blocks: [
        {
          type: "p",
          text: `${BRAND} ("${BRAND}," "we," "us") facilitates access to licensed healthcare providers ("Providers") who deliver telehealth consultations through ${BRAND}'s platform. These services are limited to telehealth care for ${SERVICES}. ${BRAND} is not a primary care provider, hospital or emergency service.`,
        },
        { type: "p", text: 'By proceeding, you ("Patient") acknowledge you have read, understood and agree to the terms of this Telehealth Consent.' },
      ],
    },
    {
      title: "Nature of telehealth services",
      blocks: [
        {
          type: "p",
          text: "Telehealth involves the delivery of healthcare services using electronic communications, including video, audio, text and secure messaging. You understand that:",
        },
        {
          type: "list",
          items: [
            "Telehealth consultations may differ from in-person visits. The Provider may not be able to perform a physical examination.",
            "Technical difficulties may interrupt or prevent a consultation. In such cases, an alternative method of communication may be used.",
            "Not all health conditions are appropriate for telehealth. Your Provider will determine whether your condition can be adequately assessed and treated via telehealth.",
            "A telehealth Provider-patient relationship is not a substitute for an ongoing relationship with a primary care provider.",
          ],
        },
      ],
    },
    {
      title: "Consent to receive telehealth services",
      blocks: [
        { type: "p", text: `By submitting your information to ${BRAND} and proceeding with a consultation, you:` },
        {
          type: "list",
          items: [
            `Voluntarily consent to participate in telehealth consultations with Providers affiliated with or accessible through ${BRAND}'s platform.`,
            "Acknowledge that you have truthfully and completely disclosed your health history, current medications, allergies and any other relevant medical information.",
            "Understand that withholding or misrepresenting health information may result in inappropriate treatment recommendations and that you accept full responsibility for inaccurate disclosures.",
            "Accept that Providers may determine, at their sole clinical discretion, that telehealth services are not appropriate for your condition, and may decline to prescribe or may refer you to in-person care.",
            "Agree that no prescriptions are guaranteed and that a medical consultation does not guarantee any particular outcome or treatment plan.",
          ],
        },
      ],
    },
    {
      title: "Risks and limitations",
      blocks: [
        { type: "p", text: "You acknowledge the following limitations and risks inherent to telehealth:" },
        {
          type: "list",
          items: [
            "Inability to perform physical examinations may limit the Provider's ability to diagnose certain conditions.",
            "Delays in information transmission due to technology failures could affect care.",
            "Security protocols are in place, but no electronic transmission is completely without risk.",
            "In rare cases, information transmitted may be insufficient to allow appropriate medical decision-making, and the Provider may need to refer you to in-person care.",
          ],
        },
      ],
    },
    {
      title: "State-specific availability",
      blocks: [
        {
          type: "p",
          text: "Telehealth services may be available in all 50 states where clinically appropriate and permitted by applicable law. Clinical care is provided by licensed providers affiliated with Elite Care Health, an independent physician group, and only by a provider authorized to practice in the state where you are located at the time of your consultation. Eligibility for treatment is determined by a licensed provider.",
        },
        { type: "p", text: `If you are unsure whether services are available in your state, contact us through ${CONTACT} before enrolling.` },
      ],
    },
    {
      title: "Emergency disclaimer",
      blocks: [
        { type: "p", text: `${BRAND} is not an emergency service. Telehealth is not appropriate for medical emergencies.` },
        {
          type: "notice",
          text: "If you are experiencing a medical emergency, including but not limited to chest pain, difficulty breathing, stroke symptoms, severe bleeding or thoughts of harming yourself or others, call 911 immediately or go to the nearest emergency room.",
        },
        { type: "p", text: `Do not use ${BRAND}'s platform or messaging system to request emergency care.` },
      ],
    },
    {
      title: "Provider-patient relationship",
      blocks: [
        {
          type: "p",
          text: `A telehealth consultation through ${BRAND}'s platform creates a limited provider-patient relationship for the specific purpose of the care described above. This relationship:`,
        },
        {
          type: "list",
          items: [
            "Does not constitute an ongoing primary care relationship.",
            "Does not create a duty by the Provider to provide future care beyond the scope of the initial consultation or active service.",
            "May be terminated by the Provider at any time if clinically appropriate or if you violate the [Terms of Service](/terms-of-service).",
          ],
        },
      ],
    },
    {
      title: "Data privacy and security",
      blocks: [
        {
          type: "p",
          text: "Health information you provide is handled in accordance with our [Privacy Policy](/privacy-policy) and applicable privacy requirements. Safeguards are used when protected health information (PHI) is stored or transmitted. Consultations are not recorded without your consent. Service providers with access to PHI are required to protect it as required by applicable law and contract.",
        },
      ],
    },
    {
      title: "Withdrawal of consent",
      blocks: [
        {
          type: "p",
          text: `You may withdraw this consent at any time by contacting us through ${CONTACT}. Withdrawal of consent will not affect the lawfulness of any services already rendered.`,
        },
      ],
    },
    {
      title: "Limitation of liability",
      blocks: [
        {
          type: "p",
          text: `To the fullest extent permitted by applicable law, ${BRAND}, its officers, directors, employees, affiliated Providers and technology partners shall not be liable for any indirect, incidental, special or consequential damages arising out of telehealth services, including outcomes related to delayed diagnosis, technical failure or treatment decisions made in reliance on incomplete information provided by the Patient.`,
        },
      ],
    },
    {
      title: "Initial intake and follow-up consent",
      blocks: [
        { type: "subhead", text: "I acknowledge that:" },
        {
          type: "list",
          items: [
            "The evaluation will be conducted remotely via video, phone or digital communication.",
            "The provider will rely on my self-reported medical history to make an informed decision.",
            "The telehealth consultation does not guarantee clearance for medication.",
            "The provider may request additional information or lab tests if needed before prescribing.",
          ],
        },
        { type: "subhead", text: "I understand that:" },
        {
          type: "list",
          items: [
            "Telehealth involves electronic communication to evaluate, diagnose and manage my healthcare.",
            "No in-person physical examination will be performed as part of this consultation.",
            "The provider may use third-party telemedicine software for video or phone calls.",
            "My medical information may be stored electronically for record-keeping.",
          ],
        },
        { type: "subhead", text: "I acknowledge the following potential risks:" },
        {
          type: "list",
          items: [
            "Incomplete evaluation due to lack of physical exam. Certain conditions may require in-person assessment.",
            "Technology limitations. Technical difficulties could disrupt the consultation.",
            "Delays in medical decision-making if additional information or testing is required.",
            "Potential loss of privacy due to electronic communication vulnerabilities.",
          ],
        },
        { type: "subhead", text: "I acknowledge that:" },
        {
          type: "list",
          items: [
            "My telehealth consultation is confidential and protected under HIPAA.",
            "The provider will not share my information without my consent unless legally required.",
            "I must take precautions to ensure privacy on my end (for example, using a secure connection).",
            "I am not obligated to proceed with telehealth-based evaluation if I prefer in-person care.",
            `I consent to receiving telehealth medical services as part of my ${BRAND} service.`,
            "My service includes medical review, provider review, care coordination and treatment fulfillment if approved by a licensed Provider.",
            "Prescriptions are not guaranteed and are only issued if approved by a licensed Provider based on their medical judgment.",
            "If approved, treatment will be fulfilled through Rx Ave Health, a licensed U.S. pharmacy, and shipped directly to me as part of my service.",
            "Follow-up check-ins are required before additional treatment may be approved.",
            "Any required lab tests or additional evaluations requested by my Provider are my responsibility.",
          ],
        },
        { type: "subhead", text: "By agreeing to this form, I confirm that:" },
        {
          type: "list",
          items: [
            "I have read and understand this Telehealth Consent.",
            "I have had the opportunity to ask questions about my telehealth consultation.",
            "I understand the risks, benefits and limitations of telehealth-based evaluation and treatment.",
            `I voluntarily consent to receiving remote medical evaluation through ${BRAND}.`,
          ],
        },
      ],
    },
    { title: "Contact", blocks: [{ type: "p", text: `If you have questions about this Telehealth Consent, contact us through ${CONTACT}.` }] },
  ],
};

/* ------------------------------------------------------------------ */
/* Cancellation & Refund Policy                                        */
/* ------------------------------------------------------------------ */

const refunds: LegalDoc = {
  slug: "cancellation-refund-policy",
  title: "Cancellation & Refund Policy",
  navLabel: "Cancellation & Refunds",
  updated: UPDATED,
  intro: [
    {
      type: "p",
      text: `This Cancellation & Refund Policy applies to all memberships and services purchased through ${BRAND} ("${BRAND}," "we," "us"). ${BRAND} offers a telehealth membership that includes medical review, Provider support, messaging and treatment fulfillment if treatment is approved by a licensed Provider. We want to be transparent about how billing works and what options are available to you. For questions, contact us through ${CONTACT}.`,
    },
  ],
  sections: [
    {
      title: "Cancellation of a membership",
      blocks: [
        { type: "p", text: `You may cancel your ${BRAND} membership at any time. To cancel:` },
        {
          type: "defs",
          numbered: true,
          items: [
            { term: "Online request", text: `Submit a cancellation request through ${CONTACT} with your full name and the email address used for enrollment.` },
            { term: "Confirmation", text: "Our team will confirm your cancellation request in writing." },
          ],
        },
        {
          type: "p",
          text: "Cancellations are processed within 1 business day of receipt. Upon cancellation, you retain access to any remaining membership benefits through the end of your current membership period. Membership fees are non-refundable once your intake has been submitted for Provider review, except as described below.",
        },
      ],
    },
    {
      title: "Pre-clinical review cancellation",
      blocks: [
        {
          type: "p",
          text: "If you cancel or request a refund before your intake form has been reviewed by a Provider (that is, before clinical evaluation begins), you are eligible for a full refund of any membership or intake fee paid.",
        },
      ],
    },
    {
      title: "Post-clinical review cancellation",
      blocks: [
        {
          type: "p",
          text: "Once a licensed Provider has reviewed your intake and begun your clinical evaluation, the doctor consultation fee is non-refundable. This is because a Provider's time and clinical judgment have been applied to your case.",
        },
        { type: "p", text: "If you are not ultimately prescribed a treatment, see the next section." },
      ],
    },
    {
      title: "Not approved by a Provider",
      blocks: [
        {
          type: "p",
          text: "If a licensed Provider reviews your intake and determines that you are not a candidate for treatment, you will receive a full refund of the membership payment minus the non-refundable doctor consultation fee. The consultation fee is non-refundable because a Provider's time and clinical judgment have been applied to your case.",
        },
      ],
    },
    {
      title: "Compounded prescription medications: no returns",
      blocks: [
        {
          type: "p",
          text: `Compounded medications dispensed through ${BRAND} are custom-made by licensed 503A compounding pharmacies. Because compounded medications are prepared specifically for individual patients, they cannot be returned, resold or reused once shipped, in accordance with federal pharmacy regulations and state pharmacy board requirements.`,
        },
        {
          type: "p",
          text: "All sales of dispensed compounded medications are final. No refunds will be issued for compounded medications after they have shipped, except in the case of a pharmacy error or damaged/incorrect delivery (see Damaged, incorrect or lost orders below).",
        },
      ],
    },
    {
      title: "Membership billing disputes",
      blocks: [
        {
          type: "p",
          text: `If you believe you were charged in error, contact us within 30 days of the charge through ${CONTACT}. We will review your account and, if an error occurred, issue a correction or refund within 5–7 business days.`,
        },
        {
          type: "p",
          text: "We ask that you contact us directly before initiating a chargeback. Unauthorized chargebacks for legitimately rendered services may result in membership suspension.",
        },
      ],
    },
    {
      title: "Damaged, incorrect or lost orders",
      blocks: [
        {
          type: "defs",
          items: [
            {
              term: "Damaged or incorrect orders",
              text: `If your order arrives damaged or contains the wrong medication or dosage, contact us through ${CONTACT} within 7 days of delivery. Include photos of the packaging and product. We will coordinate a replacement at no cost.`,
            },
            {
              term: "Lost in transit",
              text: "If tracking confirms your order was lost in transit and not delivered, contact us within 14 days of the expected delivery date. We will reship your order at no additional charge.",
            },
          ],
        },
        {
          type: "p",
          text: `${BRAND} is not responsible for orders marked delivered to the correct address that are reported missing more than 7 days after the delivery confirmation date.`,
        },
      ],
    },
    {
      title: "Refund processing times",
      blocks: [
        {
          type: "p",
          text: "Approved refunds are processed within 5–10 business days and credited to the original payment method. Depending on your bank or card issuer, it may take an additional 3–5 business days for the credit to appear on your statement.",
        },
      ],
    },
    { title: "Contact us", blocks: [{ type: "p", text: `For any cancellation or refund inquiry, contact us through ${CONTACT}.` }] },
  ],
};

export const legalDocs: LegalDoc[] = [privacy, terms, hipaa, telehealth, refunds];

export const legalDisclaimer = "This page provides general information and is not medical advice.";

/**
 * Legal and compliance pages. The five policies are the Karpa Client Legal Pages Template, version 2026.12.29, with
 * Optimum Wellness LLC details, Clause B (testosterone) and Clause D (state notices). The Consumer Health Data page is
 * the text supplied by the client. Do not reword; changes come from the client or Karpa. Inline links use [label](/path).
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
  /** Text before the date. Defaults to "Last updated". */
  dateLabel?: string;
  intro?: Block[];
  sections: Section[];
};

/** Footer order. */
export const legalDocs: LegalDoc[] = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    navLabel: "Privacy Policy",
    updated: "December 22, 2026",
    intro: [
      {
        type: "p",
        text: "This Privacy Policy describes how Optimum Wellness LLC (“Optimum Wellness,” “we,” “us,” “our”) collects, uses and protects information you provide when using our website and telehealth services (“Services”). By using the Services, you agree to the practices described here. For our full HIPAA Notice of Privacy Practices, which covers how we handle your Protected Health Information (PHI), see our HIPAA Notice at [https://www.optimumwellness.net/hipaa-notice](/hipaa-notice)."
      }
    ],
    sections: [
      {
        title: "Who we are",
        blocks: [
          {
            type: "p",
            text: "Optimum Wellness LLC, 30 N Gould St, Ste R, Sheridan, WY 82801"
          },
          {
            type: "p",
            text: "Contact: [ask@optimumwellness.net](mailto:ask@optimumwellness.net)"
          }
        ]
      },
      {
        title: "Information we collect",
        blocks: [
          {
            type: "subhead",
            text: "Information you provide"
          },
          {
            type: "list",
            items: [
              "Name, email address, phone number and date of birth",
              "Mailing address (for medication shipments)",
              "Health history, current medications, allergies and health goals provided in your intake form",
              "Consultation notes and communications with affiliated Providers",
              "Payment information processed by the payment provider selected for the Services"
            ]
          },
          {
            type: "subhead",
            text: "Information collected automatically"
          },
          {
            type: "list",
            items: [
              "IP address, browser type and device information",
              "Pages visited and time spent on the site",
              "Referring URLs",
              "Cookies and similar tracking technologies (see Section 7)"
            ]
          }
        ]
      },
      {
        title: "How we use your information",
        blocks: [
          {
            type: "p",
            text: "We use your information to:"
          },
          {
            type: "list",
            items: [
              "Facilitate your intake, Provider consultation and treatment workflow",
              "Process program enrollment and recurring billing",
              "Communicate with you about your account, orders and care coordination",
              "Send appointment reminders, health updates and program-related messages",
              "Improve our platform, services and patient experience",
              "Comply with legal obligations and respond to regulatory inquiries",
              "Prevent fraud and protect the security of our platform"
            ]
          }
        ]
      },
      {
        title: "Health information and HIPAA",
        blocks: [
          {
            type: "p",
            text: "Optimum Wellness and the licensed providers involved in your care handle Protected Health Information (PHI) in accordance with applicable privacy requirements. Your health information may be:"
          },
          {
            type: "list",
            items: [
              "Shared with affiliated licensed Providers only as necessary to deliver your care",
              "Stored and transmitted using safeguards appropriate to the information and applicable law",
              "Accessible to service providers only as needed to support the Services and subject to applicable agreements"
            ]
          },
          {
            type: "p",
            text: "For your full rights as a patient, including the right to access, amend or restrict use of your PHI, see our [HIPAA Notice of Privacy Practices](/hipaa-notice)."
          },
          {
            type: "p",
            text: "Washington, Nevada and similar state residents: see our [Consumer Health Data Privacy Policy](/consumer-health-data)."
          }
        ]
      },
      {
        title: "Third-party service providers",
        blocks: [
          {
            type: "p",
            text: "We share your information with the following third parties who assist in operating our Services:"
          },
          {
            type: "list",
            items: [
              "Payment processor: Payment processing. Data shared: name, email, billing address, payment method.",
              "Dispensing pharmacies (Vios Compounding Pharmacy, The Pharmacy Hub and MediVera Compounding Pharmacy): Medication fulfillment. Data shared: name, address, prescription details."
            ]
          },
          {
            type: "p",
            text: "Service providers that handle PHI are required to protect it as required by applicable law and contract. We do not sell personal information for monetary consideration."
          }
        ]
      },
      {
        title: "SMS and email communications",
        blocks: [
          {
            type: "p",
            text: "By providing your phone number and checking the SMS consent box during enrollment, you consent to receive text messages from Optimum Wellness related to your account, appointments, health updates and membership."
          },
          {
            type: "p",
            text: "To opt out of SMS: reply STOP to any message. Standard message and data rates may apply."
          },
          {
            type: "p",
            text: "To opt out of marketing emails: click “Unsubscribe” in any marketing email. Transactional messages (billing, appointment confirmations) may still be sent as necessary to manage your account."
          }
        ]
      },
      {
        title: "Cookies and analytics",
        blocks: [
          {
            type: "p",
            text: "We use cookies and similar technologies to:"
          },
          {
            type: "list",
            items: [
              "Keep you logged in to your account",
              "Understand how patients use our site (via analytics tools)",
              "Improve site performance and personalization",
              "Measure and improve our advertising"
            ]
          },
          {
            type: "subhead",
            text: "Analytics partners"
          },
          {
            type: "list",
            items: [
              "We do not share your intake answers, health information or patient account activity with advertising partners."
            ]
          },
          {
            type: "p",
            text: "You can disable cookies in your browser settings, though some features may not function properly."
          }
        ]
      },
      {
        title: "Your rights",
        blocks: [
          {
            type: "p",
            text: "You have the right to:"
          },
          {
            type: "list",
            items: [
              "Access the personal information we hold about you",
              "Correct inaccurate information",
              "Request deletion of your personal data (subject to legal retention requirements)",
              "Opt out of SMS and marketing email communications",
              "Receive a copy of your data in a portable format upon request"
            ]
          },
          {
            type: "p",
            text: "To exercise any of these rights, contact us at [ask@optimumwellness.net](mailto:ask@optimumwellness.net). We will respond within 30 days."
          }
        ]
      },
      {
        title: "Your California privacy rights",
        blocks: [
          {
            type: "p",
            text: "This section applies to California residents and supplements the rest of this Privacy Policy, as required by the California Consumer Privacy Act, as amended by the California Privacy Rights Act (together, the “CCPA”)."
          },
          {
            type: "p",
            text: "Medical information and Protected Health Information that we or the providers involved in your care handle under the California Confidentiality of Medical Information Act or HIPAA are governed by those laws and our HIPAA Notice, and are not covered by this section to the extent the CCPA exempts them."
          },
          {
            type: "subhead",
            text: "Personal information we collect"
          },
          {
            type: "p",
            text: "In the past 12 months we have collected the following categories of personal information:"
          },
          {
            type: "list",
            items: [
              "Identifiers: name, email address, phone number, mailing address, IP address and online identifiers such as cookie IDs",
              "Customer records: billing details handled through our payment provider",
              "Characteristics of protected classifications: such as date of birth and sex, when provided in your intake",
              "Commercial information: programs and services you purchase or consider",
              "Internet or network activity: pages visited, referring URLs and interactions with our website and emails",
              "Approximate location: general location derived from your IP address",
              "Sensitive personal information: health information you provide for your care, and account login credentials"
            ]
          },
          {
            type: "p",
            text: "We collect this information from you, from your browser or device, and from service providers who help us operate the Services. We use it for the purposes described in “How we use your information” and keep it as described in “Data retention.”"
          },
          {
            type: "subhead",
            text: "How we disclose personal information"
          },
          {
            type: "p",
            text: "We disclose personal information to service providers and contractors for business purposes, such as payment processing, pharmacy fulfillment, hosting, email delivery and analytics. They may use it only to provide services to us."
          },
          {
            type: "subhead",
            text: "Sale and sharing of personal information"
          },
          {
            type: "p",
            text: "We do not sell personal information, and we do not share it for cross-context behavioral advertising."
          },
          {
            type: "p",
            text: "We do not sell or share health information, intake answers or patient account information for advertising. We do not knowingly sell or share the personal information of consumers under 16."
          },
          {
            type: "subhead",
            text: "Sensitive personal information"
          },
          {
            type: "p",
            text: "We use sensitive personal information only to provide the Services you request and for other purposes permitted by the CCPA. We do not use it to infer characteristics about you, and we do not sell or share it."
          },
          {
            type: "subhead",
            text: "Your rights"
          },
          {
            type: "p",
            text: "If you are a California resident, you have the right to:"
          },
          {
            type: "list",
            items: [
              "Know and access the personal information we have collected about you, including the categories, sources, purposes and the third parties we disclose it to",
              "Delete personal information we have collected from you, subject to legal exceptions such as medical record retention requirements",
              "Correct inaccurate personal information",
              "Opt out of the sale or sharing of your personal information, should our practices change",
              "Not be discriminated against for exercising any of these rights"
            ]
          },
          {
            type: "subhead",
            text: "How to submit a request"
          },
          {
            type: "p",
            text: "Email [ask@optimumwellness.net](mailto:ask@optimumwellness.net) with the subject line “California Privacy Request.” We will verify your identity by matching information you provide with information we already hold, and we will respond within 45 days (or tell you if we need up to 45 more days, as the law allows). You may use an authorized agent to make a request for you; we may ask the agent for proof of authorization and ask you to verify your identity directly."
          },
          {
            type: "subhead",
            text: "Shine the Light"
          },
          {
            type: "p",
            text: "We do not disclose personal information to third parties for their own direct marketing purposes."
          }
        ]
      },
      {
        title: "Data security",
        blocks: [
          {
            type: "p",
            text: "We use administrative, physical and technical safeguards designed to protect personal information, which may include:"
          },
          {
            type: "list",
            items: [
              "Protected transmission of sensitive information",
              "Restricted storage and handling of health and payment information",
              "Access controls limiting data access to authorized personnel",
              "Regular security reviews and vendor assessments"
            ]
          },
          {
            type: "p",
            text: "No system is 100% secure. If you believe your account has been compromised, contact us immediately at [ask@optimumwellness.net](mailto:ask@optimumwellness.net)."
          }
        ]
      },
      {
        title: "Data retention",
        blocks: [
          {
            type: "p",
            text: "Records are retained for 7 years. Protected health information is securely destroyed after the retention period. Payment records are retained as required by applicable financial regulations."
          }
        ]
      },
      {
        title: "Children",
        blocks: [
          {
            type: "p",
            text: "Our Services are not directed at anyone under the age of 18. We do not knowingly collect personal information from minors. If we learn that a minor has submitted information, we will delete it promptly."
          }
        ]
      },
      {
        title: "Data breach notification",
        blocks: [
          {
            type: "p",
            text: "In the event of a security breach involving your personal information or PHI, we will notify affected individuals without unreasonable delay and in accordance with applicable federal and state breach notification laws, including HIPAA’s Breach Notification Rule."
          }
        ]
      },
      {
        title: "Governing law and dispute resolution",
        blocks: [
          {
            type: "p",
            text: "This Privacy Policy is governed by the laws of the state in which Optimum Wellness is legally established. Any dispute arising out of or relating to this policy shall be resolved by binding arbitration under the American Arbitration Association’s Consumer Arbitration Rules. You waive your right to participate in class action litigation."
          }
        ]
      },
      {
        title: "Changes to this policy",
        blocks: [
          {
            type: "p",
            text: "We may update this Privacy Policy from time to time. When we do, we will update the “Last updated” date. If changes are material, we will notify you by email. Continued use of the Services after changes take effect constitutes your acceptance of the revised policy."
          }
        ]
      },
      {
        title: "Contact",
        blocks: [
          {
            type: "p",
            text: "Optimum Wellness LLC, 30 N Gould St, Ste R, Sheridan, WY 82801"
          },
          {
            type: "p",
            text: "Contact: [ask@optimumwellness.net](mailto:ask@optimumwellness.net)"
          }
        ]
      }
    ]
  },
  {
    slug: "terms-of-service",
    title: "Terms of Service",
    navLabel: "Terms of Service",
    updated: "December 22, 2026",
    intro: [
      {
        type: "p",
        text: "These Terms of Service (“Terms”) govern your use of the Optimum Wellness LLC (“Optimum Wellness,” “we,” “us,” “our”) website, platform and program services and any associated applications or communications (“Services”). By accessing the Services, creating an account, submitting an intake form or enrolling in a program, you agree to these Terms. If you do not agree, do not use the Services."
      }
    ],
    sections: [
      {
        title: "About Optimum Wellness",
        blocks: [
          {
            type: "p",
            text: "Optimum Wellness is a healthcare technology company. We connect patients with licensed healthcare providers affiliated with Elite Care Health (“Providers”) who offer telehealth consultations and telehealth care for weight management, peptides, hormone therapy, testosterone therapy, hair loss, skincare and sexual health."
          },
          {
            type: "p",
            text: "Optimum Wellness is a technology platform. Optimum Wellness is not a licensed medical provider, pharmacy or pharmaceutical manufacturer. Clinical decisions, including whether to prescribe a medication and at what dosage, are made solely by licensed providers affiliated with Elite Care Health. Prescription medications are dispensed by licensed U.S. 503A compounding pharmacies: Vios Compounding Pharmacy, The Pharmacy Hub and MediVera Compounding Pharmacy (each, a “Pharmacy”)."
          }
        ]
      },
      {
        title: "Eligibility",
        blocks: [
          {
            type: "p",
            text: "To use the Services, you must:"
          },
          {
            type: "list",
            items: [
              "Be at least 18 years of age",
              "Be a resident of the United States in a state where Optimum Wellness’s affiliated Providers are licensed to practice",
              "Have the legal capacity to enter into a binding agreement",
              "Not be prohibited from receiving telehealth services under applicable law"
            ]
          },
          {
            type: "p",
            text: "By using the Services, you represent that you meet these eligibility requirements. We reserve the right to terminate accounts that do not meet eligibility criteria."
          }
        ]
      },
      {
        title: "How it works",
        blocks: [
          {
            type: "list",
            items: [
              "Medical intake: You complete a medical intake form providing your health history, medications, goals and other relevant information.",
              "Pre-qualification: Based on your intake responses, you are shown whether you appear to pre-qualify for care.",
              "Membership payment: If you pre-qualify, you may enroll in a telehealth program by providing your payment method. You are charged the program fee only after a Provider issues a prescription.",
              "Provider review: Your intake is sent to a licensed Provider for medical review. The Provider determines, in their sole clinical judgment, whether treatment is appropriate. Prescriptions are not guaranteed.",
              "Prescription and fulfillment: If the Provider approves treatment, the prescription is sent to a Pharmacy, which fulfills and ships the approved treatment directly to you as part of your membership.",
              "Ongoing support: You receive ongoing Provider support, messaging and care coordination through Optimum Wellness during your current program period.",
              "Follow-up check-ins: You complete follow-up check-ins before additional treatment may be approved."
            ]
          },
          {
            type: "p",
            text: "Optimum Wellness does not make prescribing decisions. All prescribing decisions are made by licensed Providers based on their independent medical judgment."
          }
        ]
      },
      {
        title: "No guaranteed outcomes",
        blocks: [
          {
            type: "p",
            text: "Results vary by individual. No specific health outcomes, including but not limited to symptom relief, weight-management progress, wellness, energy levels or other metrics, are guaranteed."
          },
          {
            type: "p",
            text: "No prescription is guaranteed as a result of completing an intake or enrolling in a program. If a Provider determines that a treatment is not appropriate for you, you will not receive a prescription, and you will not be charged the program fee."
          },
          {
            type: "p",
            text: "Statements about treatments available through Optimum Wellness have not been evaluated by the Food and Drug Administration. These services are not intended to diagnose, treat, cure or prevent any disease."
          }
        ]
      },
      {
        title: "Program and billing",
        blocks: [
          {
            type: "p",
            text: "Optimum Wellness’s Services are offered through a telehealth program that includes medical review, provider support, messaging and prescription fulfillment when treatment is approved by a licensed provider. You are not purchasing medications or products separately. By enrolling:"
          },
          {
            type: "list",
            items: [
              "You authorize Optimum Wellness to charge your payment method for the program fee, as disclosed at enrollment, only after a Provider issues a prescription.",
              "If a Provider does not issue a prescription, you are not charged the program fee. Once you have been charged, our [Cancellation & Refund Policy](/cancellation-refund-policy) applies.",
              "You are responsible for maintaining accurate payment information.",
              "Prices are subject to change with reasonable advance notice."
            ]
          }
        ]
      },
      {
        title: "Cancellation",
        blocks: [
          {
            type: "p",
            text: "You may cancel your program at any time. Cancellation takes effect at the end of your current program period; you retain access through that date. To cancel, email a request to [ask@optimumwellness.net](mailto:ask@optimumwellness.net)."
          },
          {
            type: "p",
            text: "For complete details on refund eligibility, medication return policy and billing disputes, see our [Cancellation & Refund Policy](/cancellation-refund-policy)."
          }
        ]
      },
      {
        title: "Your responsibilities",
        blocks: [
          {
            type: "p",
            text: "You agree to:"
          },
          {
            type: "list",
            items: [
              "Provide accurate and complete health information in your intake form and during consultations. Withholding or misrepresenting health information may result in inappropriate clinical recommendations and is your sole responsibility.",
              "Use the Services only for your own care.",
              "Not share your account credentials.",
              "Not use the Services if you are experiencing a medical emergency (call 911 or go to your nearest emergency room).",
              "Comply with all applicable laws and the instructions of your treating Provider."
            ]
          }
        ]
      },
      {
        title: "Medical disclaimer and emergency notice",
        blocks: [
          {
            type: "p",
            text: "Optimum Wellness’s Services are not for medical emergencies. If you are experiencing a medical emergency, including chest pain, difficulty breathing, stroke symptoms, severe bleeding or thoughts of harming yourself or others, call 911 immediately or go to the nearest emergency room."
          },
          {
            type: "p",
            text: "Optimum Wellness does not provide primary care, emergency care or urgent care services."
          }
        ]
      },
      {
        title: "Intellectual property",
        blocks: [
          {
            type: "p",
            text: "All content, trademarks, designs, software, workflows and materials provided through the Services are owned by or licensed to Optimum Wellness and are protected by applicable intellectual property laws. You may not reproduce, distribute or create derivative works without our written permission."
          }
        ]
      },
      {
        title: "Limitation of liability",
        blocks: [
          {
            type: "p",
            text: "To the fullest extent permitted by applicable law, Optimum Wellness, its officers, directors, employees, affiliated Providers, the Pharmacies and technology vendors shall not be liable for:"
          },
          {
            type: "list",
            items: [
              "Any indirect, incidental, special, consequential or punitive damages",
              "Loss of data, revenue, profits or goodwill",
              "Outcomes related to Provider clinical decisions, Pharmacy preparation or treatment results",
              "Technical failures, delays or service interruptions"
            ]
          },
          {
            type: "p",
            text: "Our total liability for any claim arising out of or relating to these Terms or the Services shall not exceed the amount you paid to Optimum Wellness in the three (3) months preceding the claim."
          }
        ]
      },
      {
        title: "Indemnification",
        blocks: [
          {
            type: "p",
            text: "You agree to indemnify, defend and hold harmless Optimum Wellness, its officers, directors, employees, affiliated Providers and the Pharmacies from and against any claims, liabilities, damages or expenses (including reasonable attorneys’ fees) arising from: (a) your use of the Services; (b) your violation of these Terms; (c) inaccurate or incomplete health information you provided; or (d) your violation of any applicable law."
          }
        ]
      },
      {
        title: "Governing law and dispute resolution",
        blocks: [
          {
            type: "p",
            text: "These Terms are governed by the laws of the state in which Optimum Wellness is legally established, without regard to conflict of law principles. You agree that any dispute arising out of or relating to these Terms or the Services shall be resolved by binding arbitration administered by the American Arbitration Association (AAA) under its Consumer Arbitration Rules."
          },
          {
            type: "p",
            text: "You waive your right to participate in a class action lawsuit or class-wide arbitration. You and Optimum Wellness agree to bring claims only in your individual capacity."
          },
          {
            type: "p",
            text: "Nothing in this section prevents either party from seeking emergency injunctive relief in a court of competent jurisdiction to prevent irreparable harm."
          }
        ]
      },
      {
        title: "Changes to these Terms",
        blocks: [
          {
            type: "p",
            text: "We may update these Terms from time to time. When we do, we will update the “Last updated” date and notify you by email if the changes are material. Continued use of the Services after changes take effect constitutes your acceptance of the revised Terms."
          }
        ]
      },
      {
        title: "Contact",
        blocks: [
          {
            type: "p",
            text: "Optimum Wellness LLC, 30 N Gould St, Ste R, Sheridan, WY 82801"
          },
          {
            type: "p",
            text: "Contact: [ask@optimumwellness.net](mailto:ask@optimumwellness.net)"
          }
        ]
      }
    ]
  },
  {
    slug: "telehealth-consent",
    title: "Telehealth Consent",
    navLabel: "Telehealth Consent",
    updated: "December 22, 2026",
    intro: [],
    sections: [
      {
        title: "Purpose and scope",
        blocks: [
          {
            type: "p",
            text: "Optimum Wellness LLC (“Optimum Wellness,” “we,” “us,” “our”) facilitates access to licensed healthcare providers (“Providers”) who deliver telehealth consultations through Optimum Wellness’s platform. These services are limited to telehealth care for weight management, peptides, hormone therapy, testosterone therapy, hair loss, skincare and sexual health. Optimum Wellness is not a primary care provider, hospital or emergency service."
          },
          {
            type: "p",
            text: "By proceeding, you (“Patient”) acknowledge you have read, understood and agree to the terms of this Telehealth Consent."
          }
        ]
      },
      {
        title: "Nature of telehealth services",
        blocks: [
          {
            type: "p",
            text: "Telehealth involves the delivery of healthcare services using electronic communications, including video, audio, text and secure messaging. You understand that:"
          },
          {
            type: "list",
            items: [
              "Telehealth consultations may differ from in-person visits. The Provider may not be able to perform a physical examination.",
              "Technical difficulties may interrupt or prevent a consultation. In such cases, an alternative method of communication may be used.",
              "Not all health conditions are appropriate for telehealth. Your Provider will determine whether your condition can be adequately assessed and treated via telehealth.",
              "A telehealth Provider-patient relationship is not a substitute for an ongoing relationship with a primary care provider."
            ]
          }
        ]
      },
      {
        title: "Consent to receive telehealth services",
        blocks: [
          {
            type: "p",
            text: "By submitting your information to Optimum Wellness and proceeding with a consultation, you:"
          },
          {
            type: "list",
            items: [
              "Voluntarily consent to participate in telehealth consultations with Providers affiliated with or accessible through Optimum Wellness’s platform.",
              "Acknowledge that you have truthfully and completely disclosed your health history, current medications, allergies and any other relevant medical information.",
              "Understand that withholding or misrepresenting health information may result in inappropriate treatment recommendations and that you accept full responsibility for inaccurate disclosures.",
              "Accept that Providers may determine, at their sole clinical discretion, that telehealth services are not appropriate for your condition, and may decline to prescribe or may refer you to in-person care.",
              "Agree that no prescriptions are guaranteed and that a medical consultation does not guarantee any particular outcome or treatment plan."
            ]
          }
        ]
      },
      {
        title: "Risks and limitations",
        blocks: [
          {
            type: "p",
            text: "You acknowledge the following limitations and risks inherent to telehealth:"
          },
          {
            type: "list",
            items: [
              "Inability to perform physical examinations may limit the Provider’s ability to diagnose certain conditions.",
              "Delays in information transmission due to technology failures could affect care.",
              "Security protocols are in place, but no electronic transmission is completely without risk.",
              "In rare cases, information transmitted may be insufficient to allow appropriate medical decision-making, and the Provider may need to refer you to in-person care."
            ]
          }
        ]
      },
      {
        title: "State-specific availability",
        blocks: [
          {
            type: "p",
            text: "Optimum Wellness’s telehealth services are only available in states where our affiliated Providers hold active, valid medical licenses. Telehealth services may be available in all 50 states where clinically appropriate and permitted by applicable law; availability may change as provider licensing status changes. You represent that you are located in a state where services are currently offered at the time of your consultation."
          },
          {
            type: "p",
            text: "If you are unsure whether services are available in your state, contact us at [ask@optimumwellness.net](mailto:ask@optimumwellness.net) before enrolling."
          }
        ]
      },
      {
        title: "Emergency disclaimer",
        blocks: [
          {
            type: "p",
            text: "Optimum Wellness is not an emergency service. Telehealth is not appropriate for medical emergencies."
          },
          {
            type: "notice",
            text: "If you are experiencing a medical emergency, including but not limited to chest pain, difficulty breathing, stroke symptoms, severe bleeding or thoughts of harming yourself or others, call 911 immediately or go to the nearest emergency room."
          },
          {
            type: "p",
            text: "Do not use Optimum Wellness’s platform or messaging system to request emergency care."
          }
        ]
      },
      {
        title: "Provider-patient relationship",
        blocks: [
          {
            type: "p",
            text: "A telehealth consultation through Optimum Wellness’s platform creates a limited provider-patient relationship between you and the Provider for the specific purpose of the care described above. This relationship:"
          },
          {
            type: "list",
            items: [
              "Does not constitute an ongoing primary care relationship.",
              "Does not create a duty by the Provider to provide future care beyond the scope of the initial consultation or active program.",
              "May be terminated by the Provider at any time if clinically appropriate or if you violate the [Terms of Service](/terms-of-service)."
            ]
          }
        ]
      },
      {
        title: "Data privacy and security",
        blocks: [
          {
            type: "p",
            text: "Health information you provide is handled in accordance with our [Privacy Policy](/privacy-policy) and applicable privacy requirements. Safeguards are used when protected health information (PHI) is stored or transmitted. Consultations are not recorded without your consent. Service providers with access to PHI are required to protect it as required by applicable law and contract."
          }
        ]
      },
      {
        title: "Withdrawal of consent",
        blocks: [
          {
            type: "p",
            text: "You may withdraw this consent at any time by contacting us at [ask@optimumwellness.net](mailto:ask@optimumwellness.net) or by canceling your membership. Withdrawal of consent will not affect the lawfulness of any services already rendered."
          }
        ]
      },
      {
        title: "Limitation of liability",
        blocks: [
          {
            type: "p",
            text: "To the fullest extent permitted by applicable law, Optimum Wellness, its officers, directors, employees, affiliated Providers and technology partners shall not be liable for any indirect, incidental, special or consequential damages arising out of telehealth services, including outcomes related to delayed diagnosis, technical failure or treatment decisions made in reliance on incomplete information provided by the Patient."
          }
        ]
      },
      {
        title: "Initial intake and follow-up consent",
        blocks: [
          {
            type: "subhead",
            text: "I acknowledge that"
          },
          {
            type: "list",
            items: [
              "The evaluation will be conducted remotely via video, phone or digital communication.",
              "The provider will rely on my self-reported medical history to make an informed decision.",
              "The telehealth consultation does not guarantee clearance for medication.",
              "The provider may request additional information or lab tests if needed before prescribing."
            ]
          },
          {
            type: "subhead",
            text: "I understand that"
          },
          {
            type: "list",
            items: [
              "Telehealth involves electronic communication to evaluate, diagnose and manage my healthcare.",
              "No in-person physical examination will be performed as part of this consultation.",
              "The provider may use third-party telemedicine software for video or phone calls.",
              "My medical information may be stored electronically for record-keeping."
            ]
          },
          {
            type: "subhead",
            text: "I acknowledge the following potential risks"
          },
          {
            type: "list",
            items: [
              "Incomplete evaluation due to lack of physical exam. Certain conditions may require in-person assessment.",
              "Technology limitations. Technical difficulties could disrupt the consultation.",
              "Delays in medical decision-making if additional information or testing is required.",
              "Potential loss of privacy due to electronic communication vulnerabilities."
            ]
          },
          {
            type: "subhead",
            text: "I acknowledge that"
          },
          {
            type: "list",
            items: [
              "My telehealth consultation is confidential and protected under HIPAA.",
              "The provider will not share my information without my consent unless legally required.",
              "I must take precautions to ensure privacy on my end (for example, using a secure connection).",
              "I am not obligated to proceed with telehealth-based evaluation if I prefer in-person care."
            ]
          },
          {
            type: "p",
            text: "I consent to receiving telehealth medical services as part of my Optimum Wellness membership"
          },
          {
            type: "list",
            items: [
              "My membership includes medical review, Provider support, messaging and treatment fulfillment if approved by a licensed Provider.",
              "Prescriptions are not guaranteed and are only issued if approved by a licensed Provider based on their medical judgment.",
              "If approved, treatment will be fulfilled by a licensed U.S. 503A compounding pharmacy (Vios Compounding Pharmacy, The Pharmacy Hub or MediVera Compounding Pharmacy) and shipped directly to me as part of my membership.",
              "Follow-up check-ins are required before additional treatment may be approved.",
              "Any required lab tests or additional evaluations requested by my Provider are my responsibility."
            ]
          },
          {
            type: "subhead",
            text: "By agreeing to this form, I confirm that"
          },
          {
            type: "list",
            items: [
              "I have read and understand this Telehealth Consent.",
              "I have had the opportunity to ask questions about my telehealth consultation.",
              "I understand the risks, benefits and limitations of telehealth-based evaluation and treatment.",
              "I voluntarily consent to receiving remote medical evaluation through Optimum Wellness."
            ]
          }
        ]
      },
      {
        title: "Testosterone treatment",
        blocks: [
          {
            type: "p",
            text: "Testosterone is a Schedule III controlled substance. A licensed Provider may prescribe it only for a legitimate medical purpose, after reviewing required lab results and as federal and state law allow. Baseline and follow-up lab tests are required. A live video visit is required, and an in-person visit may be required in some cases. The Provider may check your state’s prescription monitoring database. Treatment may not be available in every state. It is illegal to share or resell this medication."
          }
        ]
      },
      {
        title: "State notices",
        blocks: [
          {
            type: "list",
            items: [
              "California: Physicians are licensed and regulated by the Medical Board of California. To check a license or file a complaint, visit [www.mbc.ca.gov](https://www.mbc.ca.gov). The federal Open Payments database lists payments that drug and device companies make to physicians and other providers. It is available at [https://openpaymentsdata.cms.gov](https://openpaymentsdata.cms.gov).",
              "Texas: Complaints about physicians and other licensees of the Texas Medical Board, including physician assistants, may be reported to the Board at [www.tmb.state.tx.us](https://www.tmb.state.tx.us).",
              "Vermont: You may refuse telehealth and ask for in-person care. Neither you nor the Provider may record the visit. Provider information is available at [https://elite-care.health](https://elite-care.health)."
            ]
          }
        ]
      },
      {
        title: "Contact",
        blocks: [
          {
            type: "p",
            text: "If you have questions about this Telehealth Consent, contact us at [ask@optimumwellness.net](mailto:ask@optimumwellness.net)."
          },
          {
            type: "p",
            text: "Optimum Wellness LLC, 30 N Gould St, Ste R, Sheridan, WY 82801"
          }
        ]
      }
    ]
  },
  {
    slug: "cancellation-refund-policy",
    title: "Cancellation & Refund Policy",
    navLabel: "Cancellation & Refunds",
    updated: "December 22, 2026",
    intro: [
      {
        type: "p",
        text: "This Cancellation & Refund Policy applies to all programs and services purchased through Optimum Wellness LLC (“Optimum Wellness,” “we,” “us,” “our”). A program may include medical review, provider support, messaging and prescription fulfillment when treatment is approved by a licensed provider. We want to be transparent about how billing works and what options are available to you. For questions, contact us at [ask@optimumwellness.net](mailto:ask@optimumwellness.net)."
      }
    ],
    sections: [
      {
        title: "Cancellation of a program",
        blocks: [
          {
            type: "p",
            text: "You may cancel your Optimum Wellness program at any time. To cancel:"
          },
          {
            type: "list",
            items: [
              "Online request: Email a cancellation request to [ask@optimumwellness.net](mailto:ask@optimumwellness.net) with your full name and the email address used for enrollment.",
              "Confirmation: Our team will confirm your cancellation request in writing."
            ]
          },
          {
            type: "p",
            text: "Cancellations are processed within 1 business day of receipt. Upon cancellation, you retain access to any remaining program benefits through the end of your current program period. You are charged the program fee only after a Provider issues a prescription."
          }
        ]
      },
      {
        title: "Pre-clinical review cancellation",
        blocks: [
          {
            type: "p",
            text: "If you cancel before your intake form has been reviewed by a Provider (that is, before clinical evaluation begins), you will not be charged the program fee."
          }
        ]
      },
      {
        title: "Post-clinical review cancellation",
        blocks: [
          {
            type: "p",
            text: "If you cancel after a licensed Provider has begun your clinical evaluation but before a prescription is issued, you will not be charged the program fee."
          },
          {
            type: "p",
            text: "If you are not ultimately prescribed a treatment, see Section 5 below. If you are prescribed treatment but wish to cancel before shipping, see Section 4 below."
          }
        ]
      },
      {
        title: "Cancellation after prescription but before shipment",
        blocks: [
          {
            type: "p",
            text: "If you cancel after a Provider has issued a prescription but before your treatment has shipped, and the order can still be canceled, we will refund the program fee."
          },
          {
            type: "p",
            text: "To request a pre-shipment cancellation, contact us immediately at [ask@optimumwellness.net](mailto:ask@optimumwellness.net). We cannot guarantee cancellation once an order has been transmitted to the pharmacy."
          }
        ]
      },
      {
        title: "Not approved by a Provider",
        blocks: [
          {
            type: "p",
            text: "If a licensed Provider reviews your intake and determines that you are not a candidate for treatment, you will not be charged the program fee, so there is nothing to refund. Any pre-authorization hold on your payment method will be released."
          }
        ]
      },
      {
        title: "Compounded prescription medications: no returns",
        blocks: [
          {
            type: "p",
            text: "Compounded medications ordered through Optimum Wellness are prepared specifically for individual patients by licensed pharmacies. They cannot be returned, resold or reused once shipped, in accordance with federal pharmacy regulations and state pharmacy board requirements."
          },
          {
            type: "p",
            text: "All sales of dispensed compounded medications are final. No refunds will be issued for compounded medications after they have shipped, except in the case of a pharmacy error or damaged/incorrect delivery (see Section 8)."
          }
        ]
      },
      {
        title: "Membership billing disputes",
        blocks: [
          {
            type: "p",
            text: "If you believe you were charged in error, contact us at [ask@optimumwellness.net](mailto:ask@optimumwellness.net) within 30 days of the charge. We will review your account and, if an error occurred, issue a correction or refund within 5–7 business days."
          },
          {
            type: "p",
            text: "We ask that you contact us directly before initiating a chargeback. Unauthorized chargebacks for legitimately rendered services may result in program suspension."
          }
        ]
      },
      {
        title: "Damaged, incorrect or lost orders",
        blocks: [
          {
            type: "subhead",
            text: "Damaged or incorrect orders"
          },
          {
            type: "p",
            text: "If your order arrives damaged or contains the wrong medication or dosage, contact us at [ask@optimumwellness.net](mailto:ask@optimumwellness.net) within 7 days of delivery. Include photos of the packaging and product. We will coordinate a replacement at no cost."
          },
          {
            type: "subhead",
            text: "Lost in transit"
          },
          {
            type: "p",
            text: "If tracking confirms your order was lost in transit and not delivered, contact us within 14 days of the expected delivery date. We will arrange for your order to be reshipped at no additional charge."
          },
          {
            type: "p",
            text: "Optimum Wellness is not responsible for orders marked delivered to the correct address that are reported missing more than 7 days after the delivery confirmation date."
          }
        ]
      },
      {
        title: "Refund processing times",
        blocks: [
          {
            type: "p",
            text: "Approved refunds are processed within 5–10 business days and credited to the original payment method. Depending on your bank or card issuer, it may take an additional 3–5 business days for the credit to appear on your statement."
          }
        ]
      },
      {
        title: "Contact us",
        blocks: [
          {
            type: "p",
            text: "For any cancellation or refund inquiry, contact [ask@optimumwellness.net](mailto:ask@optimumwellness.net)."
          },
          {
            type: "p",
            text: "Optimum Wellness LLC, 30 N Gould St, Ste R, Sheridan, WY 82801"
          }
        ]
      }
    ]
  },
  {
    slug: "consumer-health-data",
    title: "Optimum Wellness LLC Consumer Health Data Privacy Policy",
    navLabel: "Consumer Health Data",
    updated: "December 20, 2026",
    dateLabel: "Effective date:",
    intro: [
      {
        type: "p",
        text: "This policy applies to \"consumer health data\" as defined by the Washington My Health My Data Act, Nevada SB 370 and similar state laws. Protected health information covered by HIPAA is governed by our [Notice of Privacy Practices](/hipaa-notice) instead."
      }
    ],
    sections: [
      {
        title: "Consumer Health Data We Collect",
        blocks: [
          {
            type: "list",
            items: [
              "Health conditions, symptoms, medications, treatment goals and history you enter in an intake or message",
              "Information that shows you are seeking a health service, such as starting an intake for a specific treatment",
              "Body measurements, lab results and photos you choose to provide",
              "Precise location only if needed to confirm you are in a state where we can serve you"
            ]
          }
        ]
      },
      {
        title: "Why We Collect and Use It",
        blocks: [
          {
            type: "p",
            text: "Only to provide the Services you request: to connect you with a licensed provider, support prescriptions and orders, process payment, communicate about your care, and meet legal requirements. We do not use it for advertising."
          }
        ]
      },
      {
        title: "Where It Comes From",
        blocks: [
          {
            type: "p",
            text: "From you, from your providers and pharmacy, and from laboratories your provider uses."
          }
        ]
      },
      {
        title: "Who We Share It With",
        blocks: [
          {
            type: "list",
            items: [
              "Licensed providers affiliated with Elite Care Health, and the dispensing pharmacies (Vios Compounding Pharmacy, The Pharmacy Hub, and MediVera Compounding Pharmacy), for your care",
              "Service providers that process it on our behalf under contract, such as our technology platform (Karpa Health), hosting, payment, lab and shipping vendors",
              "Government authorities when the law requires it"
            ]
          },
          {
            type: "p",
            text: "We do not sell consumer health data. We do not share it with advertisers or social media platforms. We do not set up geofences around health care facilities."
          }
        ]
      },
      {
        title: "Your Rights",
        blocks: [
          {
            type: "p",
            text: "You may ask us to:"
          },
          {
            type: "list",
            items: [
              "Confirm whether we collect, share or sell your consumer health data, and give you a copy",
              "Give you a list of all third parties and affiliates we have shared it with, and how to contact them",
              "Delete your consumer health data, subject to medical record-keeping laws",
              "Withdraw your consent to our collecting or sharing it"
            ]
          },
          {
            type: "p",
            text: "Email [ask@optimumwellness.net](mailto:ask@optimumwellness.net) with the subject \"Consumer health data request.\" We will verify your identity and respond within 45 days. If we deny your request, you may appeal by replying to our decision. If you are not satisfied with the appeal, you may contact your state Attorney General (Washington: [atg.wa.gov](https://www.atg.wa.gov); Nevada: [ag.nv.gov](https://www.ag.nv.gov))."
          }
        ]
      },
      {
        title: "Contact",
        blocks: [
          {
            type: "p",
            text: "Optimum Wellness LLC, Attn: Privacy Officer"
          },
          {
            type: "p",
            text: "30 N Gould St, Ste R, Sheridan, WY 82801"
          },
          {
            type: "p",
            text: "[ask@optimumwellness.net](mailto:ask@optimumwellness.net)"
          }
        ]
      }
    ]
  },
  {
    slug: "hipaa-notice",
    title: "HIPAA Notice of Privacy Practices",
    navLabel: "HIPAA Notice",
    updated: "December 22, 2026",
    intro: [
      {
        type: "notice",
        text: "This Notice describes how medical information about you may be used and disclosed and how you can get access to this information. Please review it carefully."
      }
    ],
    sections: [
      {
        title: "Who we are",
        blocks: [
          {
            type: "p",
            text: "Optimum Wellness LLC (“Optimum Wellness,” “we,” “us,” “our”) is a healthcare technology company that facilitates access to licensed healthcare providers for telehealth consultations and telehealth care for weight management, peptides, hormone therapy, testosterone therapy, hair loss, skincare and sexual health. We are committed to protecting the privacy of our patients (“you,” “your”) and complying with the Health Insurance Portability and Accountability Act of 1996 (HIPAA) and applicable state privacy laws."
          },
          {
            type: "p",
            text: "Privacy Officer contact: [ask@optimumwellness.net](mailto:ask@optimumwellness.net)"
          }
        ]
      },
      {
        title: "Protected Health Information (PHI)",
        blocks: [
          {
            type: "p",
            text: "“Protected Health Information” (PHI) is individually identifiable health information that relates to your past, present or future physical or mental health, the provision of healthcare to you, or the payment for such care. PHI includes information in any form: written, electronic or oral."
          },
          {
            type: "p",
            text: "We collect PHI that you provide, including:"
          },
          {
            type: "list",
            items: [
              "Name, date of birth, email address, phone number and mailing address",
              "Health history, current medications, allergies and lab results",
              "Consultation notes and treatment plans created by affiliated Providers",
              "Payment information processed by the payment provider selected for the Services"
            ]
          }
        ]
      },
      {
        title: "How we use and disclose PHI",
        blocks: [
          {
            type: "p",
            text: "We use and disclose your PHI only as permitted or required by law. Primary uses include:"
          },
          {
            type: "list",
            items: [
              "Treatment: Sharing your PHI with affiliated Providers to facilitate your consultations and care coordination.",
              "Payment: Sharing your PHI with payment processors and, where applicable, with payers, to process charges for services rendered.",
              "Healthcare operations: Using PHI for quality improvement, auditing, compliance monitoring and Provider credentialing activities.",
              "Required by law: Disclosing PHI when required by federal or state law, including to public health authorities, law enforcement (in limited circumstances) or the Department of Health and Human Services (HHS) for compliance investigations.",
              "Business Associates: We may share PHI with vendors that support our operations, including patient communications and care coordination, subject to applicable legal and contractual safeguards."
            ]
          },
          {
            type: "p",
            text: "We do not sell your PHI. We do not use your PHI for marketing purposes without your separate written authorization."
          }
        ]
      },
      {
        title: "Your rights as a patient",
        blocks: [
          {
            type: "p",
            text: "You have the following rights regarding your PHI:"
          },
          {
            type: "list",
            items: [
              "Right to access: You may request a copy of your PHI held by Optimum Wellness or affiliated Providers. Requests will be fulfilled within 30 days. We may charge a reasonable fee for copies.",
              "Right to amend: If you believe PHI in your record is incorrect or incomplete, you may request an amendment. We may deny the request if we determine the record is accurate.",
              "Right to an accounting of disclosures: You may request a list of disclosures of your PHI made by Optimum Wellness, other than disclosures for treatment, payment or healthcare operations.",
              "Right to request restrictions: You may request restrictions on how we use or disclose your PHI. We are not always required to agree to your request, but we will consider it.",
              "Right to confidential communications: You may request that we contact you in a specific way (for example, by email only) or at a specific location.",
              "Right to receive this Notice: You have the right to receive a paper copy of this Notice upon request."
            ]
          },
          {
            type: "p",
            text: "To exercise any of these rights, contact our Privacy Officer at [ask@optimumwellness.net](mailto:ask@optimumwellness.net)."
          }
        ]
      },
      {
        title: "Data security",
        blocks: [
          {
            type: "p",
            text: "We use administrative, physical and technical safeguards designed to protect PHI from unauthorized access, use or disclosure, which may include:"
          },
          {
            type: "list",
            items: [
              "Safeguards for PHI during transmission and storage",
              "Access controls limiting PHI access to authorized personnel",
              "Audit logs tracking access to and modifications of PHI",
              "Appropriate agreements with service providers that handle PHI"
            ]
          }
        ]
      },
      {
        title: "Breach notification",
        blocks: [
          {
            type: "p",
            text: "In the event of a breach of unsecured PHI, we will notify affected individuals without unreasonable delay and within 60 days of discovery, as required by HIPAA’s Breach Notification Rule. Notification will include a description of the breach, the types of information involved, steps you should take to protect yourself and steps we are taking to investigate and mitigate the breach."
          }
        ]
      },
      {
        title: "Retention",
        blocks: [
          {
            type: "p",
            text: "We retain PHI for a minimum of seven (7) years from the date of service, or as otherwise required by applicable state law. When PHI is no longer needed, it is securely destroyed."
          }
        ]
      },
      {
        title: "How to file a complaint",
        blocks: [
          {
            type: "p",
            text: "If you believe your privacy rights have been violated, you may file a complaint with:"
          },
          {
            type: "list",
            items: [
              "Optimum Wellness Privacy Officer: [ask@optimumwellness.net](mailto:ask@optimumwellness.net)",
              "U.S. Department of Health and Human Services, Office for Civil Rights: [hhs.gov/hipaa/filing-a-complaint](https://www.hhs.gov/hipaa/filing-a-complaint/index.html)"
            ]
          },
          {
            type: "p",
            text: "You will not be retaliated against for filing a complaint."
          }
        ]
      },
      {
        title: "Changes to this Notice",
        blocks: [
          {
            type: "p",
            text: "We reserve the right to change the terms of this Notice at any time. Updated versions will be posted on this page and will apply to all PHI we maintain. If we make a material change, we will notify you by email."
          }
        ]
      },
      {
        title: "Contact",
        blocks: [
          {
            type: "p",
            text: "Optimum Wellness LLC, 30 N Gould St, Ste R, Sheridan, WY 82801"
          },
          {
            type: "p",
            text: "Contact: [ask@optimumwellness.net](mailto:ask@optimumwellness.net)"
          }
        ]
      }
    ]
  }
];

export const legalDisclaimer = "This page provides general information and is not medical advice.";

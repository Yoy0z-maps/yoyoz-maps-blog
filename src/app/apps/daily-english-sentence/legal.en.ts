import type { LegalDocument } from "@/components/apps/LegalSections";

// Translation of legal.ts. Change both together.
export const privacyPolicyEn: LegalDocument = {
  title: "Privacy Policy",
  summary:
    "Daily English Sentence (오늘의 문장) handles personal information only to the extent necessary and keeps study records separate for each user account.",
  announcedAt: "14 December 2026",
  effectiveAt: "21 December 2026",
  sections: [
    {
      title: "1. Purpose of this policy",
      paragraphs: [
        "The Daily English Sentence team (the “Operator”) complies with the Personal Information Protection Act of Korea and other applicable laws, and publishes this policy so that you can easily see what information is handled and why.",
        "The Service is intended for users aged 14 or older. By signing in, you are considered to have confirmed that you are at least 14.",
      ],
    },
    {
      title: "2. Information we handle and how it is collected",
      bullets: [
        "Social sign-in information: Supabase user identifier, sign-in provider, and email, nickname and profile image if the provider passes them on",
        "Study information: completion records for daily sentences, current position in the study order, current streak, longest streak and total number of sentences studied",
        "Usage statistics: Firebase Analytics app instance identifier, app launches, sessions, screen views, engagement time, and device and app version information. Analytics events do not directly include your email, name, study answers or sign-in account ID.",
        "Saved items and review information: saved sentences and categories, review answers, whether answers were correct, number of wrong answers and mastered status",
        "Voice information (if you consent): your voice, recorded when you request a pronunciation assessment. It is used only while the assessment is processed, discarded as soon as the feedback is created, and not stored.",
        "Pronunciation assessment information: the sentence assessed; overall, accuracy, fluency and completeness scores; the recognized sentence; results for each word and phoneme; recording length; and the date and time of the assessment",
        "Ad reward information: a one-time token used to confirm that a rewarded ad was watched, the ad transaction identifier, and whether and when the reward was granted",
        "Voice data consent information: whether you consented, when you consented or withdrew consent, the version of the notice you agreed to, and the app platform and version",
        "Subscription information: information on your entitlement to the Service, such as premium status, plan and period of use",
        "Automatically generated information: access times, IP address, device and operating system information, app error and network request logs, and authentication session information",
        "Advertising information: the advertising identifier or identifiers linked to the app or device, the IP address from which an approximate location can be inferred, interactions such as ad views and clicks, and diagnostic and performance information may be processed by the Google Mobile Ads SDK to the extent allowed by law and your device settings",
      ],
      paragraphs: [
        "Information is collected through Apple, Google and Kakao sign-in, your actions in the app, microphone recordings that you start by pressing the record button for a pronunciation assessment, Supabase authentication and database, and the Google advertising SDK. The Operator does not directly collect resident registration numbers, precise location, contacts or your photo library, and does not use the microphone unless you press the record button. Voice information is handled only if you separately consented to voice data processing when you first used pronunciation assessment.",
      ],
    },
    {
      title: "3. Why we use personal information",
      bullets: [
        "Identifying members, signing in, keeping sessions active and protecting accounts",
        "Syncing study records between devices, and providing streaks, review, the wrong-answer notebook and saved sentences",
        "Providing pronunciation assessment and corrective feedback, keeping your own assessment results, and managing the history of consent to voice data processing",
        "Managing the number of pronunciation assessments, confirming additional uses granted for watching rewarded ads, and preventing abuse",
        "Showing banner and rewarded ads to free users and preventing abuse",
        "Diagnosing errors, improving the stability and security of the Service, and answering questions",
        "Improving the learning service by analyzing daily and monthly active users, return visits and user retention",
        "Meeting legal obligations and handling disputes",
      ],
    },
    {
      title: "4. Retention and deletion",
      paragraphs: [
        "Account information, study information, pronunciation assessment results, ad reward records and records of consent to voice data processing are kept until you delete your account. When you use “회원탈퇴하기” (Delete account) in Settings, your Supabase authentication account and the linked profile, study records, saved sentences, review and wrong-answer records, pronunciation assessment results, ad reward records and records of consent to voice data processing are processed for deletion.",
        "Voice recorded for a pronunciation assessment is used only while the assessment is processed and is discarded as soon as the feedback is created. It is not stored on the Operator's servers or by the pronunciation assessment provider, and any recording temporarily left on your device is deleted as soon as you receive the result or cancel the recording.",
        "Usage records kept to calculate the cost of running the Service (date and time of the assessment, recording length and processing result) may be retained after you delete your account, once the account identifier has been removed so that you cannot be identified.",
        "Information that must be kept by law, or that is needed for security or dispute handling, may be kept separately for as long as needed for that purpose and then destroyed in a way that cannot be undone. Information that social sign-in providers and advertising providers process themselves is subject to their own policies.",
      ],
    },
    {
      title: "5. External services and processing outside Korea",
      paragraphs: [
        "The Operator uses the services of the providers below for authentication, cloud storage, social sign-in, advertising and pronunciation assessment. In doing so, information needed to provide the Service may be processed in data centers outside Korea over encrypted networks. The actual storage region and subprocessors may vary depending on each provider's latest policies and the settings of the Operator's cloud projects.",
      ],
      bullets: [
        "Supabase Inc.: member authentication, database, server functions and account deletion",
        "Google LLC: Google sign-in, AdMob banner and rewarded ads, reward confirmation and prevention of ad fraud, and usage analysis with Firebase Analytics",
        "Microsoft Corporation: pronunciation assessment using Azure AI Speech. Voice is processed in the Korea Central region, discarded immediately after the assessment and not stored.",
        "Apple Inc.: Apple sign-in",
        "Kakao Corp.: Kakao sign-in",
      ],
      links: [
        {
          label: "Supabase Privacy Policy",
          url: "https://supabase.com/privacy",
        },
        {
          label: "Google Privacy Policy",
          url: "https://policies.google.com/privacy?hl=en",
        },
        {
          label: "Microsoft Privacy Statement",
          url: "https://privacy.microsoft.com/en-us/privacystatement",
        },
        {
          label: "Apple Privacy Policy",
          url: "https://www.apple.com/legal/privacy/en-ww/",
        },
        {
          label: "Kakao Privacy Policy (Korean)",
          url: "https://www.kakao.com/policy/privacy",
        },
      ],
    },
    {
      title: "6. Advertising and your privacy choices",
      paragraphs: [
        "The free plan may show Google AdMob banner ads and rewarded ads. The app applies ad content ratings and restrictions intended to protect minors. Where the operating system or applicable law requires it, you may be given a separate choice about the use of the advertising identifier or personalized ads.",
        "If you watch a rewarded ad to get additional pronunciation assessments, a one-time token and ad transaction information are passed to the Operator's server through Google AdMob to confirm the reward. Your sign-in account identifier is not passed to the advertising provider in this process.",
        "You can find the scope of the data processed by the advertising provider and your choices in the Google Privacy Policy and in your device's privacy settings.",
      ],
    },
    {
      title: "7. Your rights and how to use them",
      bullets: [
        "You can check your sign-in provider, sync status and account identification information on the Settings screen.",
        "If you need incorrect information corrected, or want processing stopped or information deleted, you can ask through the developer contact shown in the app store.",
        "You can directly request deletion of your account and linked study data with “회원탈퇴하기” (Delete account) in Settings.",
        "Information held by external services for which you want to withdraw consent can be managed in the account and privacy settings of the sign-in or advertising provider concerned.",
        "You can withdraw your consent to voice data processing for pronunciation assessment at any time under “음성 데이터 처리 동의” (Consent to voice data processing) in Settings. If you withdraw it, you cannot use pronunciation assessment, and results already saved are kept until you delete your account.",
        "You can revoke microphone access at any time in your device settings. If you do, you cannot use pronunciation assessment, but you can keep using other features such as listening to native-speaker audio.",
      ],
    },
    {
      title: "8. Security measures",
      bullets: [
        "Encryption in transit and access control based on authentication tokens",
        "Separation of data by user through Supabase Row Level Security",
        "Keeping server secret keys out of the app and using server functions with limited permissions",
        "Database relationships set up so that linked data is deleted together when an account is deleted",
        "Pronunciation assessment results belong to the user's account and can be viewed only by that user, with database access restricted so that they cannot be edited in the app or accessed by other users",
        "Recorded voice is not written to server storage, databases or logs and is discarded immediately after the assessment",
      ],
    },
    {
      title: "9. Users under 14",
      paragraphs: [
        "The Service does not allow children under 14 to sign up and does not knowingly collect their information. If the Operator learns that a user under 14 has signed up, it may delete the account and related information after checking.",
      ],
    },
    {
      title: "10. Privacy questions and remedies",
      paragraphs: [
        "The Daily English Sentence team is responsible for privacy matters. Please send questions to the developer contact shown on the Daily English Sentence (오늘의 문장) page in the app store.",
        "If you need advice on a privacy violation or dispute mediation, you can contact the Personal Information Infringement Report Center (118 in Korea, no area code) or the Personal Information Dispute Mediation Committee (1833-6972).",
      ],
    },
    {
      title: "11. Changes to this policy",
      paragraphs: [
        "This policy may be revised when laws, features or the external services used change. Significant changes will be announced before they apply, in the app or in the app store update notes. The announcement date and effective date are shown at the top of the document.",
      ],
    },
  ],
};

export const termsOfServiceEn: LegalDocument = {
  title: "Terms of Use",
  summary:
    "These terms set out the conditions for using the English learning service provided by Daily English Sentence (오늘의 문장), and the rights and duties of the Operator and users.",
  announcedAt: "14 December 2026",
  effectiveAt: "21 December 2026",
  sections: [
    {
      title: "1. Purpose and scope",
      paragraphs: [
        "These terms apply to your use of the mobile app, widgets, learning content and related features (the “Service”) provided by the Daily English Sentence team (the “Operator”).",
        "By completing social sign-in and using the Service, you are considered to have read and agreed to these terms and the Privacy Policy.",
      ],
    },
    {
      title: "2. Eligibility and accounts",
      bullets: [
        "Only people aged 14 or older may use the Service.",
        "You must sign in with an Apple, Google or Kakao account that you are entitled to use.",
        "You are responsible for keeping your account and means of authentication secure. If you suspect theft or unauthorized use, follow the security procedures of your social sign-in provider.",
        "Creating many accounts as one user, with automated tools or otherwise, in a way that interferes with the operation of the Service may be restricted.",
      ],
    },
    {
      title: "3. What the Service provides",
      bullets: [
        "A daily English sentence with its meaning, key expressions and examples",
        "Native-speaker-style AI audio (female and male) for the sentences you study",
        "Pronunciation assessment and corrective feedback for signed-in users (with a daily limit)",
        "Completion records, streaks and overall study progress",
        "Saved sentences, categories, review questions, a wrong-answer notebook and marking items as mastered",
        "Learning content shown in Home Screen or Lock Screen widgets",
        "Banner and rewarded ads in the free plan, and premium features that may be offered in the future",
      ],
      paragraphs: [
        "The Service requires an internet connection, and some features, such as syncing study records between devices and pronunciation assessment, require signing in. Detailed features and screens may change to improve quality.",
      ],
    },
    {
      title: "4. Learning content",
      paragraphs: [
        "The sentences and explanations in the Service are study aids, and the meaning and suitability of an expression may vary with context, region and situation. The Operator continues to review and improve the content but does not guarantee that all of it is complete or suitable for a particular exam or work purpose.",
        "For important decisions or where professional translation is needed, you should also consult an expert or other reliable sources.",
        "The native-speaker-style audio is made with AI speech synthesis, and pronunciation scores and feedback are study references produced automatically by AI. They do not guarantee official test scores or your actual pronunciation ability, and results may vary with the recording environment.",
      ],
    },
    {
      title: "5. Ads and paid features",
      paragraphs: [
        "The free plan shows banner ads, and you may be required to watch a rewarded ad before using some features such as review. If an ad is not ready or the reward cannot be confirmed properly, starting that feature may be delayed.",
        "Pronunciation assessment has a set number of basic uses per day, and you can get additional uses within a set limit by watching a rewarded ad to the end. If total usage of the Service reaches a set limit, pronunciation assessment may be temporarily restricted, and in that case watching ads will not provide additional uses.",
        "If premium products are offered, the price, period, automatic renewal and refund conditions will be explained separately on the purchase screen and under the app store's policies.",
      ],
    },
    {
      title: "6. Prohibited conduct",
      bullets: [
        "Using another person's account or authentication information without permission",
        "Bypassing, tampering with or abnormally calling the Service, its database, ads or reward process",
        "Reverse engineering the app, or copying, distributing or selling Service content in bulk beyond what is allowed",
        "Interfering with the stable operation of the Service, for example by sending malicious code or excessive automated requests",
        "Violating the law, public order or the rights of third parties",
      ],
    },
    {
      title: "7. Intellectual property",
      paragraphs: [
        "Rights to the Service, including the app's design, software, edited learning materials and trademarks, belong to the Operator or the rightful owners. You may use the content only for personal, non-commercial study.",
        "You may not copy, modify, redistribute or sell the content except where applicable law allows it or the Operator has given prior written permission.",
      ],
    },
    {
      title: "8. Changes to and suspension of the Service",
      paragraphs: [
        "All or part of the Service may be temporarily suspended because of maintenance, outages, circumstances at telecommunications, cloud, social sign-in, advertising, speech synthesis or pronunciation assessment providers, natural disasters or operational needs.",
        "The Operator will try to give notice by reasonable means if a significant change or long suspension is expected.",
      ],
    },
    {
      title: "9. Restrictions on use and deleting your account",
      paragraphs: [
        "If you seriously violate these terms or the law, or threaten the safety of the Service, the Operator may restrict your use to the extent necessary.",
        "You can end this agreement at any time with “회원탈퇴하기” (Delete account) in Settings. When you do, your account and the linked study records are deleted and cannot be recovered.",
      ],
    },
    {
      title: "10. Limits of liability",
      paragraphs: [
        "Unless there is intent or gross negligence on its part, the Operator is not liable for damage caused by temporary outages of the free Service, problems with your device or network, outages of external services, or causes attributable to you.",
        "This section does not apply to consumer rights or Operator liability that cannot be limited under applicable law.",
      ],
    },
    {
      title: "11. Governing law and disputes",
      paragraphs: [
        "These terms are interpreted under the laws of the Republic of Korea. If a dispute arises, the Operator and the user will first discuss it to reach an amicable solution. If it is not resolved, they may use the court with jurisdiction or the dispute mediation procedures provided for by applicable law.",
      ],
    },
    {
      title: "12. Changes to these terms and contact",
      paragraphs: [
        "The Operator may revise these terms to reflect changes in the law or the Service. Significant changes that are unfavorable to users will be announced before they apply, in the app or in the app store update notes.",
        "For questions about these terms or using the Service, please use the developer contact shown on the Daily English Sentence (오늘의 문장) page in the app store.",
      ],
    },
  ],
};

import Link from "next/link";
import styles from "@/components/apps/apps.module.css";

// Translation of the Korean text in page.tsx. Change both together.
export default function English() {
  return (
    <>
      <p>
        한요한 (Yohan Han) (the “Operator”) handles the personal information of
        users of the app “Took!” (툭!) as described below.
      </p>
      <h2>1. Personal information we handle and why</h2>
      <div className={styles.legalTable}>
        <table>
          <thead>
            <tr>
              <th>Information</th>
              <th>Purpose</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                The identifier and email of your Kakao, Google or Apple sign-in
                account, and the name and profile photo address the sign-in
                provider passes along with them
              </td>
              <td>Signing up, signing in and confirming your identity</td>
            </tr>
            <tr>
              <td>Nickname, profile photo (optional)</td>
              <td>Showing who you are to friends in the same group</td>
            </tr>
            <tr>
              <td>
                Drawings, writing, comments, votes, scores, game records and
                reports
              </td>
              <td>Running games, showing results and handling reports</td>
            </tr>
            <tr>
              <td>
                Push token of the device that receives notifications (optional)
              </td>
              <td>Telling you about your turn and results</td>
            </tr>
            <tr>
              <td>
                Whether and when you agreed to the terms and to 툭AI (Took AI)
              </td>
              <td>Confirming consent</td>
            </tr>
            <tr>
              <td>Access records (IP address, time)</td>
              <td>Looking into outages and abuse</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Children under 14 cannot sign up. We do not track you for advertising.
      </p>
      <h2>2. How long we keep it</h2>
      <p>
        We keep your information until you delete your account. When you delete
        it, we immediately delete your sign-in account, nickname, profile photo,
        comments, push tokens, notifications you received, sign-in records,
        consent records, and your drawings and writing in finished games.
        Drawings and writing you submitted to games your friends are still
        playing are deleted after the game ends (a relay that has not ended 14
        days after you deleted your account is closed and they are deleted), and
        all of it, including copies left in backups, is deleted within 30 days
        at the latest. Voting and participation records are kept after being
        changed so that no one can tell who they belong to. Your friends will
        see “탈퇴한 친구” (a friend who left) in place of your name, and “지운
        그림이에요” (this drawing was deleted) and “지운 글이에요” (this text
        was deleted) in place of your drawings and writing. Records that the law
        requires us to keep are stored separately, only for the required period.
      </p>
      <h2>3. Information other users can see</h2>
      <p>
        Your nickname, profile photo, drawings, writing and game results are
        visible to friends in the same group. Friends can make cards from the
        final results of games and share them outside the app, and these may
        include drawings you made. Cards do not include nicknames or group names
        by default.
      </p>
      <h2>4. Companies that process information for us and transfers abroad</h2>
      <p>
        The Operator does not sell personal information. It entrusts the work
        needed to provide the Service to the companies below.
      </p>
      <div className={styles.legalTable}>
        <table>
          <thead>
            <tr>
              <th>Recipient and country</th>
              <th>Work entrusted</th>
              <th>Information</th>
              <th>When and how</th>
              <th>Kept for</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                Supabase Inc. (US company; data is stored in the Seoul region,
                Republic of Korea)
                <br />
                privacy@supabase.com
              </td>
              <td>Sign-in, database, drawing storage and server operation</td>
              <td>Everything in section 1</td>
              <td>
                Sent over an encrypted connection whenever you use the app
              </td>
              <td>Until the account is deleted or the contract ends</td>
            </tr>
            <tr>
              <td>
                650 Industries, Inc. (Expo, United States)
                <br />
                <a href="https://expo.dev/contact">expo.dev/contact</a>
              </td>
              <td>
                Delivering push notifications, by way of the notification
                services of Apple and Google
              </td>
              <td>
                Push token and notification text (which may include
                friends&apos; nicknames and group names)
              </td>
              <td>
                Sent over an encrypted connection when a notification is sent
              </td>
              <td>Until delivery is complete</td>
            </tr>
            <tr>
              <td>
                <strong>OpenAI (United States)</strong>
                <br />
                privacy@openai.com
              </td>
              <td>
                Letting 툭AI (Took AI) choose drawings and make scores and
                comments
              </td>
              <td>
                Drawings submitted in games and their prompts.{" "}
                <strong>
                  Names, nicknames, emails, profile photos and group names are
                  not sent.
                </strong>
              </td>
              <td>
                Sent over an encrypted connection when a game among people who
                all agreed ends
              </td>
              <td>
                Up to 30 days, as records to prevent abuse. Not used to train
                AI.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>5. Sending drawings to 툭AI (Took AI) is optional</h2>
      <p>
        We ask for this consent separately when you sign up, and you can play
        every game without it. In that case, 툭AI does not take part in rounds
        you drew in. You can withdraw or give consent again at any time on the
        profile screen in the app, and after you withdraw it your drawings are
        not sent. Please do not draw anything that can identify a person, such
        as a name or a face.
      </p>
      <p>
        If you do not want push notifications, you can turn them off in your
        device settings. The transfers needed for sign-in and storage cannot be
        refused while using the Service, so if you do not want them, please
        delete your account.
      </p>
      <h2>6. How to delete your information</h2>
      <p>
        You can delete it yourself with “계정 삭제” (Delete account) at the
        bottom of the profile screen in the app. If you cannot use the app, see{" "}
        <Link href="/apps/took/delete-account?lang=en">
          Deleting Your Account
        </Link>
        . Information that no longer needs to be kept is deleted from the
        database and storage so that it cannot be recovered.
      </p>
      <h2>7. Your rights</h2>
      <p>
        You can ask at any time to see, correct or delete your personal
        information, or to have its processing stopped. You can change your
        profile photo and 툭AI consent directly in the app and delete your
        account there too. For anything else, please use the contact below.
      </p>
      <h2>8. How we keep it safe</h2>
      <p>
        All communication is encrypted, the database is closed so that only the
        server can read it, and drawings are shown only after permission is
        checked.
      </p>
      <h2>9. Privacy officer and contact</h2>
      <p>
        Privacy officer: 한요한 (Yohan Han) · Contact:{" "}
        <a href="mailto:work.johnhan@gmail.com">work.johnhan@gmail.com</a>
      </p>
      <p>
        Business name: 한요한 (Yohan Han) · Representative: 한요한 (Yohan Han) ·
        Business registration number: 854-75-00685 · Email:{" "}
        <a href="mailto:work.johnhan@gmail.com">work.johnhan@gmail.com</a>
      </p>
      <p>
        You can also get advice on privacy violations from the Personal
        Information Infringement Report Center (privacy.kisa.or.kr, 118 in
        Korea, no area code) and the Personal Information Dispute Mediation
        Committee (www.kopico.go.kr, 1833-6972).
      </p>
      <h2>10. Changes to this policy</h2>
      <p>
        If this policy changes, we will give notice in the app or on this page
        from 7 days before the change takes effect.
      </p>
    </>
  );
}

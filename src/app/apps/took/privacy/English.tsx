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
                The identifier of your Kakao, Google or Apple sign-in account
                (for Google and Apple, also your email), and the name and
                profile photo address the sign-in provider passes along with
                them
              </td>
              <td>Signing up, signing in and confirming your identity</td>
            </tr>
            <tr>
              <td>Nickname, profile photo (optional)</td>
              <td>
                Showing who you are to people in the same group and to your
                friends
              </td>
            </tr>
            <tr>
              <td>
                Drawings, writing, comments, votes, scores and game records
              </td>
              <td>Running games and showing results</td>
            </tr>
            <tr>
              <td>Friend code, friend requests and friendships</td>
              <td>
                Making friends, and showing the drawings on your My Page and
                your stories only to friends
              </td>
            </tr>
            <tr>
              <td>
                Stories, and the text, emoji and the address and position of
                GIFs added to them, and drawings you made of friends
              </td>
              <td>Showing them to friends</td>
            </tr>
            <tr>
              <td>
                Likes and comments on drawings, stories and finished relays
              </td>
              <td>Showing reactions</td>
            </tr>
            <tr>
              <td>Records of stories you viewed</td>
              <td>
                Telling the person who posted a story how many people viewed it,
                and marking stories you have not seen
              </td>
            </tr>
            <tr>
              <td>
                Settings for sharing to Home and for group notifications, and
                when you read notices
              </td>
              <td>
                Showing and notifying as you chose, and marking new notices
              </td>
            </tr>
            <tr>
              <td>
                Who reported, what was reported and who made it, the reason, an
                optional note, when it was reported and handled, and the outcome
              </td>
              <td>
                Checking and handling reports, and noticing repeated problems
              </td>
            </tr>
            <tr>
              <td>Who blocked whom, and when</td>
              <td>
                Keeping people from seeing each other after one blocks the other
              </td>
            </tr>
            <tr>
              <td>
                Your birth year and month (stored only on your phone and never
                sent to our server or KLIPY)
              </td>
              <td>Checking whether you are old enough to use GIFs</td>
            </tr>
            <tr>
              <td>Your phone&apos;s time zone (not stored)</td>
              <td>
                Checking whether drawings and photos can be sent for checking in
                your region
              </td>
            </tr>
            <tr>
              <td>
                Push token of the device that receives notifications (optional)
              </td>
              <td>
                Telling you about your turn, results, friend requests and
                drawings friends made of you
              </td>
            </tr>
            <tr>
              <td>The language you use in the app</td>
              <td>
                Showing notifications, prompts, error messages and 툭AI (Took
                AI) comments in that language
              </td>
            </tr>
            <tr>
              <td>
                The group&apos;s time zone (the time zone set on the
                creator&apos;s device when the group was created)
              </td>
              <td>
                Setting when games open and close each day, and checking whether
                툭AI is available in the region
              </td>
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
        Children under 14 cannot sign up. Sections 4 and 6 explain the ads shown
        with GIFs and stickers.
      </p>
      <h2>2. How long we keep it</h2>
      <p>
        We keep your information until you delete your account. When you delete
        it, we immediately delete your sign-in account, nickname, profile photo,
        comments, push tokens, notifications you received, sign-in records,
        consent records, the language you use in the app, friend code,
        friendships and friend requests, stories, likes, records of stories you
        viewed, drawings you made of friends, drawings friends made of you,
        records of reports and blocks (both yours and those about you), and your
        drawings and writing in finished games. Drawings and writing you
        submitted to games your friends are still playing are deleted after the
        game ends (a relay that has not ended 14 days after you deleted your
        account is closed and they are deleted), and all of it, including copies
        left in backups, is deleted within 30 days at the latest. Voting and
        participation records are kept after being changed so that no one can
        tell who they belong to. The group&apos;s time zone is a setting of the
        group, so it is kept while the group exists even if the person who
        created the group deletes their account. Other people will see “탈퇴한
        친구” (a friend who left) in place of your name, and “지운 그림이에요”
        (this drawing was deleted) and “지운 글이에요” (this text was deleted)
        in place of your drawings and writing. Records that the law requires us
        to keep are stored separately, only for the required period.
      </p>
      <p>
        Friends can no longer see a story 24 hours after it is posted. Stories
        not kept as highlights stay on our server until the year they were
        posted in ends, and then they are all deleted (Korea time; a story
        posted on December 31 is deleted after its 24 hours are over). This
        means a story can stay on our server for up to about a year after it
        disappears from the app. If you want it deleted sooner, delete it in the
        app within 24 hours or ask us at the contact below. Stories kept as
        highlights are stored until you remove them from highlights or delete
        them, and friends can see them during that time. Deleting a story also
        deletes its likes, comments and view records, and the text, emoji and
        GIF information added to it. The Operator cannot delete information
        already sent to KLIPY.
      </p>
      <p>
        The birth year and month stored on your phone are deleted when you
        delete your account in the app or delete the app. You can delete
        drawings you made in relays and games from your My Page only, or from
        the group&apos;s records as well.
      </p>
      <p>
        The note added to a report is deleted as soon as the Operator handles
        the report. The rest of the report record is deleted when either the
        person who reported or the person reported deletes their account. A
        block record is deleted when the block is removed or either person
        deletes their account.
      </p>
      <h2>3. Information other users can see</h2>
      <p>
        Your nickname, profile photo, drawings, writing and game results are
        visible to people in the same group.
      </p>
      <p>
        When a relay or game ends, the drawings you made are placed on your My
        Page and are also shared to your friends&apos; Home tab by default
        (except drawings from the 4-second challenge). This means friends who
        are not in that group can see them too. You can turn off sharing to Home
        for each drawing, or hide all drawings from a group. Friends can still
        see drawings hidden from Home on your My Page, so if you do not want to
        show a drawing, please delete it from your My Page.
      </p>
      <p>
        Stories and highlights are visible to your friends. Comments on a
        drawing or story are visible to everyone who can see it, which may
        include people who are not your friends. Drawings friends made of you
        are visible only to you. Your nickname, profile photo and number of
        friends can be seen by people who know your friend code and people in
        the same group, even if they are not your friends.
      </p>
      <p>
        People in the same group can make cards from the final results of games
        and share them outside the app, and these may include drawings you made.
        Cards do not include nicknames or group names by default.
      </p>
      <p>
        When something is reported, the Operator looks at the reported content.
        We do not tell the person reported who reported them. Blocking someone
        ends your friendship, and you can no longer see each other&apos;s My
        Page, stories or comments. We do not tell the other person that you
        blocked them. If you are in the same group, relays and games continue
        and you still see each other&apos;s nicknames, and the person you
        blocked can still see drawings you made in the group.
      </p>
      <h2>
        4. Sharing with third parties, companies that process information for
        us, and transfers abroad
      </h2>
      <p>
        The information provided to KLIPY for GIFs and ads is described below
        the table. The Operator entrusts the work needed to provide the Service
        to the companies below.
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
                Letting 툭AI (Took AI) choose drawings, make scores and
                comments, and judge whether the last answer in a relay is
                similar to the prompt. Checking whether a drawing or profile
                photo about to be posted is sexual, violent or shows self-harm
              </td>
              <td>
                Drawings submitted in games and their prompts, the last answer
                written in a relay, and the languages to write comments in (not
                who uses which language). For the check, drawings from relays,
                games and stories, drawings of friends, and newly set profile
                photos (including photos showing a face) are made smaller, and
                only the drawing or photo is sent, without saying whose it is.{" "}
                <strong>
                  Names, nicknames, emails and group names are not sent.
                </strong>
              </td>
              <td>
                Sent over an encrypted connection after all drawings are
                submitted (during voting in drawing battles, and at the end in
                the 4-second challenge). Written answers are sent when they are
                submitted, and drawings and photos to be checked are sent when
                you post them
              </td>
              <td>
                Up to 30 days, as records to prevent abuse. Not used to train
                AI.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        <strong>
          Sharing with a third party and transfer abroad to provide external
          content (GIFs, stickers and more) and in-app ads
        </strong>
      </p>
      <p>
        To provide search for GIFs, stickers and memes, along with related
        sponsored content and ads, the Company connects to an external service
        (KLIPY) as described below, and some information is transferred and
        provided abroad in the process. Here and in section 6, &quot;the
        Company&quot; means the Operator.
      </p>
      <ul>
        <li>
          Recipient: Kikliko, Inc. (KLIPY, legal@klipy.com) and its advertising
          network partners
        </li>
        <li>
          Country: United States (it may be moved to other countries where KLIPY
          and its advertising partners have data centers)
        </li>
        <li>
          When and how: sent over the network in real time when you search for
          GIFs and stickers in the app or view a story with a GIF
        </li>
        <li>
          Information provided: (users aged 18 or over who agreed to use GIFs)
          search words (queries), language and country, IP address (including
          approximate location inferred from it), and basic app and device
          information / (added only when those who also separately agreed to ads
          search) a random number made by the app, device maker and model, OS
          and version, screen size and resolution, in-app browser information,
          and the history of ads shown and clicked
        </li>
        <li>
          Purposes of the recipient: providing GIF and sticker search results,
          delivering in-app sponsored content and ads, measuring and settling ad
          performance, preventing fraudulent clicks and improving service
          quality
        </li>
        <li>
          Retention: for as long as KLIPY needs it to provide its services. It
          may be kept longer where necessary for legal obligations, resolving
          disputes or settling fees, and some of it may be kept afterwards in a
          form that does not identify you.
        </li>
        <li>
          How to refuse, and what happens: you can refuse the transfer by not
          using GIF and sticker search in the app and not opening stories with
          GIFs. Those features are then not available to you, and you can still
          use everything else.
        </li>
      </ul>
      <p>
        Only users aged 18 or over can search for and view GIFs and stickers.
        Before you first use them, the app asks for your birth year and month,
        explains this and asks for your consent. If you are under 18 or have not
        agreed, your phone does not connect to KLIPY, and a GIF on a story is
        shown only as the word &quot;GIF&quot;. You can withdraw your consent at
        any time in the app settings, and your phone then stops connecting to
        KLIPY. After you agree, if a friend&apos;s story or highlight has a GIF,
        your phone connects to KLIPY when you view it, even if you never search,
        and the address of that GIF, your IP address and device information are
        sent. Mobile advertising identifiers (IDFA, Google ADID), your birth
        year and month, your nickname, Took! account, drawings and the text on
        stories are not sent. The{" "}
        <a href="https://klipy.com/support/privacy-policy">
          KLIPY Privacy Policy
        </a>{" "}
        also explains how KLIPY handles information.
      </p>
      <h2>5. About sending drawings, photos and answers to OpenAI</h2>
      <p>
        The login screen tells you that drawings, profile photos and the last
        answer written in a relay are sent to OpenAI (United States), and by
        continuing you are considered to have agreed. They are used for 툭AI
        (Took AI) to judge drawings, and to block inappropriate drawings and
        photos before they are posted. Profile photos are used only for
        blocking. If you are already signed in, the app tells you once, and
        anything you had not agreed to before is sent only after that. Blocked
        drawings and photos are not saved, and we keep no record of the result.
        In regions where 툭AI is not available, nothing is sent for checking.
      </p>
      <p>
        If the group owner turns off 툭AI for the group, 툭AI stops judging, but
        drawings and photos are still checked. If you want neither, you can
        withdraw your consent through the contact below. After you withdraw it,
        툭AI does not take part in rounds you drew in, and your drawings,
        profile photo and answers are not sent. You can keep using the app after
        withdrawing. Please do not put anything that can identify a person, such
        as a name or a face, in your drawings or answers.
      </p>
      <p>
        Nicknames, group names, comments, text on stories and answers in relays
        are checked for banned words on our own server before they are posted.
        They are not sent outside for this check.
      </p>
      <p>
        If you do not want push notifications, you can turn them off in your
        device settings. The transfers needed for sign-in and storage cannot be
        refused while using the Service, so if you do not want them, please
        delete your account.
      </p>
      <h2>
        6. Personalized ads and the collection and use of behavioral information
      </h2>
      <p>
        <strong>Collection and use of behavioral information:</strong> To
        provide sponsored content and personalized ads in the GIF and sticker
        area of the app, the Company allows external advertising and content
        partners (such as Kikliko, Inc.) to collect and process users&apos;
        behavioral information.
      </p>
      <ul>
        <li>
          Behavioral information collected (users aged 18 or over who agreed to
          ads): search words in the app, the history of responses to ads (shown
          and clicked), a random number made by the app, and approximate
          location based on IP address. Mobile advertising identifiers
          (IDFA/ADID) are not collected.
        </li>
        <li>
          How it is collected: automatically, when a user who agreed to ads uses
          GIF and sticker search in the app or sees an ad
        </li>
        <li>
          Purposes: providing personalized ads based on your interests and the
          context, limiting how often ads are shown, and analyzing performance
        </li>
        <li>
          Retention and what happens afterwards: as set out in the privacy
          policies of KLIPY and its advertising partners
        </li>
      </ul>
      <p>
        <strong>Protection for users under 18:</strong> Users under 18 cannot
        search for or view GIFs and stickers, and no ads are shown to them.
        Their phones do not connect to KLIPY, and no information is sent to
        KLIPY.
      </p>
      <p>
        <strong>Your control (how to block personalized ads):</strong> Consent
        to ads is asked for separately from consent to use GIFs, and you can use
        GIFs without it. If you withdraw it in the app settings, no ads are
        shown and no information for advertising is sent. You can ask KLIPY
        (legal@klipy.com) directly to delete or stop processing information
        already sent.
      </p>

      <h2>7. How to delete your information</h2>
      <p>
        You can delete it yourself with “Delete account” in Settings, at the top
        right of My Page in the app. If you cannot use the app, see{" "}
        <Link href="/apps/took/delete-account?lang=en">
          Deleting Your Account
        </Link>
        . Information that no longer needs to be kept is deleted from the
        database and storage so that it cannot be recovered.
      </p>
      <h2>8. Your rights</h2>
      <p>
        You can ask at any time to see, correct or delete your personal
        information, or to have its processing stopped. You can change your
        profile photo directly in the app and delete your account there too. For
        anything else, please use the contact below.
      </p>
      <h2>9. How we keep it safe</h2>
      <p>
        All communication is encrypted, the database is closed so that only the
        server can read it, and drawings are shown only after permission is
        checked.
      </p>
      <h2>10. Privacy officer and contact</h2>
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
      <h2>11. Changes to this policy</h2>
      <p>
        If this policy changes, we will give notice in the app or on this page
        from 7 days before the change takes effect.
      </p>
    </>
  );
}

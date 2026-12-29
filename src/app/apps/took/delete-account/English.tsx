import Link from "next/link";

// Translation of the Korean text in page.tsx. Change both together.
export default function English() {
  return (
    <>
      <h2>Deleting it in the app</h2>
      <p>
        Tap your photo at the top right of the home screen to go to your
        profile, then tap “계정 삭제” (Delete account) at the very bottom.
      </p>
      <h2>If you do not have the app</h2>
      <p>
        Send an email to{" "}
        <a href="mailto:work.johnhan@gmail.com">work.johnhan@gmail.com</a> with
        the subject “툭! 계정 삭제” (Took! account deletion). Please include the
        sign-in method you signed up with (Kakao, Google or Apple) and your
        nickname. We will delete the account within 30 days after confirming
        that it is yours.
      </p>
      <h2>What is deleted</h2>
      <p>
        We delete your sign-in account, nickname, profile photo, comments, push
        tokens, notifications you received, sign-in records, consent records,
        the language you use in the app, and the drawings and writing you made.
        This cannot be undone. Drawings in games your friends are still playing
        are deleted after the game ends, within 30 days at the latest. A relay
        that has not ended 14 days after you deleted your account is closed and
        your drawings in it are deleted.
      </p>
      <h2>What is kept</h2>
      <p>
        Your friends&apos; drawings and game records, voting and participation
        records made anonymous, and the group&apos;s time zone remain. Your
        friends will see “탈퇴한 친구” (a friend who left) in place of your
        name, and “지운 그림이에요” (this drawing was deleted) and “지운
        글이에요” (this text was deleted) in place of your drawings and writing.
        See the <Link href="/apps/took/privacy?lang=en">Privacy Policy</Link>{" "}
        for details.
      </p>
    </>
  );
}

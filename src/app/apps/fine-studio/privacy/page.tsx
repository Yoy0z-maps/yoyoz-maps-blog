import {
  AppPrivacyPage,
  privacyMetadata,
} from "@/components/apps/AppPrivacyPage";
import { apps } from "@/constant/apps";

const app = apps.find((app) => app.slug === "fine-studio")!;
export const metadata = privacyMetadata(app);

export default function PrivacyPage() {
  return (
    <AppPrivacyPage app={app} announcedDate="2026-12-29" effectiveDate="2027-01-06" contentLang="en">
      <div>
        <section>
          <div>
            <p>
              {`This privacy policy applies to the `}
              <span>
                Fine Studio (Guitar Tuner, Metronome, Chord Dictionary)
              </span>
              {` application (hereby referred to as "Application") for mobile devices created by `}
              <span>YOHAN HAN</span>
              {` (hereby referred to as "Service Provider"). This service is provided as an Ad Supported service and is intended for use "AS IS".`}
            </p>
          </div>

          <div>
            <h2>Information Collection and Use</h2>
            <p>
              The Application collects certain information to provide a better
              user experience, especially when you sign in with Apple or Google.
              Signing in is optional and is needed only for the chord and scale
              library and its games:
            </p>
            <ul>
              <li>
                <span>Personal Information:</span>
                {` When you sign in with Apple (iOS) or Google (Android), we collect your `}
                <span>Name, Email Address, and unique User ID</span>
                {` to provide account-based features and synchronization.`}
              </li>
              <li>
                <span>Account Records:</span>
                {` Your sign-in method and its user ID, plan, and the times your account was created and last signed in.`}
              </li>
              <li>
                <span>Advertising Data:</span>
                {` Google AdMob may process your advertising identifier, IP address (which can indicate a general location), ad views and taps, and diagnostic information to show ads and prevent fraud.`}
              </li>
              <li>
                <span>Device Information:</span>
                {` Operating system version and basic device identifiers.`}
              </li>
            </ul>
          </div>

          <div>
            <h2>Microphone and Data on Your Device</h2>
            <ul>
              <li>
                Microphone: the tuner uses it to detect pitch. Sound is analyzed
                on your device in real time and is not recorded, saved or sent
                anywhere.
              </li>
              <li>
                Saved on your device only: settings, favorite chords and scales,
                metronome tempos, and game records. Uninstalling the Application
                removes them.
              </li>
            </ul>
          </div>
          <div>
            <h2>Ads and Your Choices</h2>
            <p>
              On iOS, the Application asks for permission before your
              device&apos;s advertising identifier is used for tracking. You can
              refuse and still use every feature, and change your choice in
              Settings &gt; Privacy &amp; Security &gt; Tracking. On Android,
              you can reset or delete the advertising ID in your device&apos;s
              Google settings. You can turn off microphone access in your device
              settings; the tuner will then not work.
            </p>
          </div>
          <div>
            <h2>User Data Deletion Rights</h2>
            <p>
              {`We value your privacy and provide clear ways for you to delete your data:`}
            </p>
            <ul>
              <li>
                <strong>In-App Deletion:</strong>{" "}
                {`You can delete your account and all associated data (Name, Email, Usage records) by navigating to the `}
                <span>Settings &gt; Delete Account</span>
                {` menu within the Application.`}
              </li>
              <li>
                <strong>Request via Email:</strong>{" "}
                {`You may also request data deletion by contacting us at `}
                <a href="mailto:work.johnhan@gmail.com">
                  work.johnhan@gmail.com
                </a>
                {`. We will verify your identity and delete all your personal information from our servers within 7 business days.`}
              </li>
            </ul>
          </div>

          <div>
            <h2>Third Party Access</h2>
            <p>
              The Application utilizes third-party services that have their own
              Privacy Policies. Information may be processed on their servers
              outside your country, including in the United States:
            </p>
            <ul>
              <li>
                <a
                  href="https://firebase.google.com/support/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Firebase (Google)
                </a>
                : sign-in and storage of your account records.
              </li>
              <li>
                <a
                  href="https://support.google.com/admob/answer/6128543?hl=ko"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  AdMob Privacy Policy
                </a>
                : banner ads.
              </li>
              <li>
                Sign-in:{" "}
                <a
                  href="https://www.apple.com/legal/privacy/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Apple
                </a>{" "}
                on iOS and{" "}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Google
                </a>{" "}
                on Android.
              </li>
              <li>
                <a
                  href="https://expo.dev/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Expo (650 Industries, Inc.)
                </a>
                : checks for and delivers app updates.
              </li>
            </ul>
          </div>

          <div>
            <h2>Data Retention Policy</h2>
            <p>
              {`The Service Provider will retain User Provided data for as long as you use the Application. Once an account is deleted via the app or by request, the data is purged immediately from our active databases, except for information we are legally required to retain.`}
            </p>
          </div>

          <div>
            <h2>Children</h2>
            <p>
              The Service Provider does not knowingly collect data from children
              under the age of 14. If we discover that a child under 14 has
              provided personal information, we will immediately delete it from
              our servers.
            </p>
          </div>

          <div>
            <h2>Security</h2>
            <p>
              We provide physical, electronic, and procedural safeguards to
              protect the information we process. For instance, all data
              transmitted between the Application and servers is encrypted using
              industry-standard protocols (HTTPS/TLS).
            </p>
          </div>

          <div>
            <h2>Feedback and Inquiries</h2>
            <p>
              If you email us or send the feedback form on this website, we
              receive what you write, your email address (optional in the form),
              any screenshots you attach, and browser, app and device
              information. We use it to reply and to fix problems. Feedback
              forms are delivered to us through Discord. To have a message
              deleted, email work.johnhan@gmail.com.
            </p>
          </div>
          <div>
            <h2>Contact Us</h2>
            <p>
              If you have any questions or suggestions about this Privacy
              Policy, please contact:
            </p>
            <a href="mailto:work.johnhan@gmail.com">work.johnhan@gmail.com</a>
            <p>
              Users in Korea can also get help with a privacy complaint from the
              Personal Information Infringement Report Center (118) or the
              Personal Information Dispute Mediation Committee (1833-6972).
            </p>
          </div>
        </section>
      </div>
    </AppPrivacyPage>
  );
}

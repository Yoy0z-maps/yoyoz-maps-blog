import type { LegalDocument } from "@/components/apps/LegalSections";

// Translation of legal.ts. Change both together.
export const privacyPolicyEn: LegalDocument = {
  title: "Privacy Policy",
  summary:
    "Magic Notch does not collect your personal information. It has no accounts, no ads and no usage analytics, and the data the app and its plugins handle is stored only on your Mac.",
  announcedAt: "23 December 2026",
  effectiveAt: "23 December 2026",
  sections: [
    {
      title: "1. Personal information we collect",
      paragraphs: [
        "The developer does not collect or receive any personal information through the app or its plugins. There is no developer server that receives data from the app.",
      ],
    },
    {
      title: "2. Data stored on your Mac",
      paragraphs: [
        "The data below is stored only on your Mac to provide the app's features, and the developer cannot see it. Track information and album art for what is playing are read from Now Playing in macOS and only shown in the notch. They are not saved.",
      ],
      bullets: [
        "Clipboard history: text, images and file information you copy, and text recognized in images. If you turn it on in Settings, screenshots taken with macOS are added too (off by default). The history is encrypted with AES-256-GCM, and the encryption key is kept in the macOS Keychain.",
        "File tray: the locations of files you place in it. The files themselves are not copied or moved.",
        "Captures and screen recordings (Capture plugin): saved as ordinary files in the folder you choose. The default folder is the Desktop. By default, captured images are also copied to the clipboard, so they may remain in the clipboard history.",
        "Memos (Memo plugin): the memos you write and the times they were created and edited. They are saved in the ~/Library/Application Support/MagicNotch/Memo folder as files that only your user account can read. They are not encrypted, so we recommend not writing sensitive content such as passwords. If you export a memo as a text file, it is saved where you choose.",
        "File conversion (File Conversion plugin): converted files are created next to the original or in a folder you choose. The original is not changed, and location information in photos is removed by default.",
        "Usage and battery information read by the System Monitor, Menu Bar Buddy and Battery plugins is only displayed and is not saved.",
        "Settings: settings of the app and its plugins, such as appearance, app language, shortcuts, excluded apps, apps placed in the top bar, apps chosen to be hidden in Menu Bar Tidy, app conditions for Keep Awake, app layouts for Workspace, and the iPhone registered for iPhone Proximity",
        "If you turn on the option to turn off the default macOS charging sound in the Event Sounds plugin, it changes the macOS charging sound setting (com.apple.PowerChime). Turning off this option or the plugin restores it.",
      ],
    },
    {
      title: "3. Protecting your clipboard history",
      paragraphs: [
        "By default, items that password managers mark as concealed and content that looks like an API key or private key are not saved. Not all sensitive content can be recognized automatically, so if needed, exclude specific apps in Settings or pause the history from the menu bar.",
      ],
    },
    {
      title: "4. macOS permissions",
      paragraphs: [
        "Each permission is used only for the features listed, and you can revoke it at any time in System Settings. Screen Recording, Microphone, Speech Recognition, Camera and Bluetooth are used only by plugins.",
      ],
      bullets: [
        "Accessibility: pasting into the frontmost app, showing volume and brightness in the notch, arranging windows, placing windows for Workspace, reading icon positions for Menu Bar Tidy (macOS 27), automatic scrolling in Capture and showing keystrokes while recording, and blocking key input during Keyboard Cleaning. Showing keystrokes is off by default. If you turn it on, the keys you press appear in the recorded video. Keyboard Cleaning only blocks key presses and does not record them.",
        "Automation: placing windows for Workspace. Only when Now Playing in macOS cannot be read, reading playback information and album art from Music and Spotify and controlling playback",
        "Screen Recording: screen capture and recording, text recognition and color picking in the Capture plugin. Text recognition is done on your Mac.",
        "Microphone: adding microphone sound to screen recordings (Capture), dictating memos (Memo), and checking sound levels to detect claps (Workspace). Dictation and clap detection do not record or save sound.",
        "Speech Recognition: dictating memos. What you say is turned into text on your Mac, and neither the sound nor the text is sent anywhere.",
        "Camera: adding webcam video to screen recordings (Capture), and checking hand positions for hand gestures (Workspace). Hand gestures do not save video.",
        "Bluetooth: checking whether your registered iPhone is nearby (iPhone Proximity). It only checks the signal strength of nearby devices, saves no device information other than for the registered iPhone, and does not save location.",
        "Files and Folders: if you choose to add macOS screenshots to the clipboard history, the app reads the folder where screenshots are saved (the Desktop by default). It opens only screenshot files and no other files.",
      ],
    },
    {
      title: "5. Network connections",
      paragraphs: [
        "The app connects to external servers only in the cases below. As with any internet connection, connection information such as your IP address and the app version may be passed to that provider, which handles it under its own policy. Clipboard history, files and captured content are not sent.",
      ],
      bullets: [
        "GitHub: checking once a day for new versions and the plugin list, showing screenshots in the plugin store, and downloading plugins and updates. You can turn off the app's automatic check in Settings → About, and automatic downloads of plugin updates in Settings → Plugins. The plugin list is still checked when automatic downloads are off.",
        "Spotify: downloading album art, only when Now Playing in macOS cannot be read and playback information is read directly from Spotify. The ID of the track being played may be sent to find the album art.",
        "Apple: the first time you use memo dictation in a language, macOS downloads the dictation model for that language from Apple. What you say is not sent.",
      ],
      links: [
        {
          label: "GitHub General Privacy Statement",
          url: "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement",
        },
        {
          label: "Apple Privacy Policy",
          url: "https://www.apple.com/legal/privacy/en-ww/",
        },
        {
          label: "Spotify Privacy Policy",
          url: "https://www.spotify.com/us/legal/privacy-policy/",
        },
      ],
    },
    {
      title: "6. Deleting your data",
      paragraphs: [
        "Stored data remains on your Mac even after you move the app to the Trash. To erase everything, quit the app and delete the items below. Running the command in the uninstall section of the GitHub README in Terminal removes them all at once. Delete capture and recording files yourself from the folder where you saved them.",
      ],
      bullets: [
        "The ~/Library/Application Support/MagicNotch folder: clipboard history, file tray, memos and installed plugins",
        "The default macOS charging sound: if you turned it off in Event Sounds, turn that option off before deleting the app, or run defaults delete com.apple.PowerChime ChimeOnAllHardware in Terminal",
        "App and plugin settings: run defaults delete app.magicnotch.MagicNotch in Terminal",
        "The “Magic Notch 클립보드 암호화 키” (Magic Notch clipboard encryption key) item in Keychain Access",
        "Permission records: run tccutil reset All app.magicnotch.MagicNotch in Terminal",
        "Items in ~/Library/Caches, ~/Library/HTTPStorages and ~/Library/WebKit whose names start with app.magicnotch.MagicNotch: temporary files and cookies kept by macOS when connecting to external servers",
      ],
    },
    {
      title: "7. Questions and feedback",
      paragraphs: [
        "Only when you send an email or the feedback form on the website yourself do we receive what you wrote, your email address (optional), attached screenshots and browser information. We use them to reply and to look into errors. The contents of the feedback form are delivered to the developer through Discord. If you want what you sent to be deleted, please ask at the email address below.",
      ],
    },
    {
      title: "8. Changes to this policy",
      paragraphs: [
        "If a change in features alters the data handled or the external connections, we will revise this page and update the effective date.",
      ],
    },
  ],
};

export const termsOfServiceEn: LegalDocument = {
  title: "Terms of Use",
  summary:
    "Magic Notch is a free, open-source Mac app. These terms set out the conditions for downloading and using the app and its plugins.",
  announcedAt: "29 December 2026",
  effectiveAt: "6 January 2027",
  sections: [
    {
      title: "1. Scope and license",
      paragraphs: [
        "These terms apply to your use of the Magic Notch app and plugins distributed by Yoy0z-maps (the “Operator”).",
        "The app's source code is published under the MIT License. The MIT License applies to using, modifying and distributing the source code, and these terms do not limit the rights it grants.",
      ],
    },
    {
      title: "2. Requirements and fees",
      paragraphs: [
        "The app runs on Apple silicon Macs with macOS 26 or later. The app and its plugins are free, and no account is needed.",
      ],
    },
    {
      title: "3. Plugins and updates",
      paragraphs: [
        "The app and plugins are downloaded from GitHub, and only plugins signed by the Magic Notch developer can be installed. Plugins may be updated separately from the app, and you can turn off automatic downloads in Settings.",
      ],
    },
    {
      title: "4. macOS permissions and your responsibilities",
      paragraphs: [
        "Some features work only with macOS permissions such as Accessibility, Screen Recording, Microphone and Camera. You can revoke permissions at any time in System Settings.",
        "Please use screen capture, recording and clipboard history in ways that do not infringe the copyright or privacy of others. We recommend keeping separate backups of important files.",
      ],
    },
    {
      title: "5. Warranty and limits of liability",
      paragraphs: [
        "The app is provided as is under the MIT License, and is not guaranteed to work without errors in every environment. Unless there is intent or gross negligence on its part, the Operator is not liable for damage caused by using the app.",
        "This section does not apply to user rights or Operator liability that cannot be limited under applicable law.",
      ],
    },
    {
      title: "6. Ending your use",
      paragraphs: [
        "You can stop using the app at any time by deleting it. The data that remains on your Mac and how to erase it are described under “Deleting your data” in the Privacy Policy.",
      ],
    },
    {
      title: "7. Governing law and disputes",
      paragraphs: [
        "These terms are interpreted under the laws of the Republic of Korea. If a dispute arises, the parties will first try to resolve it by discussion. If that fails, they may use the court with jurisdiction or the dispute mediation procedures provided for by applicable law.",
      ],
    },
    {
      title: "8. Changes to these terms and contact",
      paragraphs: [
        "When these terms change, the new text and its effective date will be posted on this page. Please send questions to the email address below.",
      ],
    },
  ],
};

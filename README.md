This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

### TipTap Pro extension

https://tiptap.dev/docs/editor/extensions/overview

```
npm config set "@tiptap-pro:registry" https://registry.tiptap.dev/
npm config set "//registry.tiptap.dev/:_authToken" tKjdLSoNNj0oklEB1BrEly47m/u5CqupdJWWCT45pmpcE9TVW5wD/4ibia0Jqek/
npm install @tiptap-pro/extension-unique-id
```

### OS 방명록

`/os` 바탕화면의 방명록 아이콘 또는 앱 목록에서 실행합니다. 닉네임(30자)과
메시지(1,000자)를 공개 방명록에 남길 수 있습니다. 글은 브라우저가 아니라
Supabase의 `os-guestbook` 비공개 Storage 버킷에 JSON으로 영구 저장됩니다.
서버 API만 서비스 키로 접근하며 목록은 20개씩 최신순으로 불러옵니다.

기존 `SUPABASE_URL`, `SUPABASE_SECRET_KEY` 서버 환경변수를 사용합니다.
새 환경에서는 `node --import tsx scripts/setup-guestbook.ts`로 버킷을 준비합니다.
실행 중인 개발 서버에 대한 통합 검증은
`node --import tsx scripts/guestbook.test.ts`로 실행합니다. 검증용 글은 종료 시 삭제됩니다.
배포 환경에도 같은 서버 환경변수가 필요합니다.

방명록 작성 시 4~128자 비밀번호를 등록합니다. 작성자는 해당 비밀번호로 메시지 수정과
삭제를 할 수 있고, 관리자 비밀번호는 삭제만 허용합니다. 비밀번호는 무작위 salt를
사용한 scrypt 해시로 저장하며 API 응답에 포함하지 않습니다. 기존 비밀번호 없는 글은
관리자 삭제만 가능합니다. 관리자 비밀번호는 서버의 `GUESTBOOK_ADMIN_PASSWORD`로
변경할 수 있으며, 미설정 시 서버에 설정된 기본 관리자 비밀번호를 사용합니다.

방명록에는 JPG·PNG·WebP 프로필 이미지 한 장을 선택할 수 있습니다(원본 최대 20MB).
브라우저에서 중앙을 정사각형으로 잘라 최대 256px WebP로 압축한 뒤 서버에서 다시 검증·재인코딩하여
최대 256KB로 저장합니다. 원본과 EXIF는 저장하지 않습니다. 이미지는 닉네임 옆 원형 프로필에 표시되며, 미선택 시 닉네임 첫 글자가 표시됩니다. 목록은 이미지 메타데이터만
받고 첨부 이미지는 지연 로딩합니다. 메시지 수정 시 첨부는 유지되며 글 삭제 시 함께
삭제됩니다. 기존 환경도 `node --import tsx scripts/setup-guestbook.ts`를 다시 실행해
비공개 버킷의 WebP 허용 설정을 적용할 수 있습니다.

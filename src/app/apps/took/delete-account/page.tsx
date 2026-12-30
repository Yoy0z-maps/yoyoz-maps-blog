import type { Metadata } from "next";
import Link from "next/link";
import {
  AppPrivacyPage,
  deletionMetadata,
} from "@/components/apps/AppPrivacyPage";
import { apps } from "@/constant/apps";
import { legalLocale, type LegalPageProps } from "@/constant/legal";
import English from "./English";

const app = apps.find((app) => app.slug === "took")!;

export function generateMetadata({ searchParams }: LegalPageProps): Metadata {
  return deletionMetadata(app, legalLocale(searchParams));
}

export default function DeleteAccountPage({ searchParams }: LegalPageProps) {
  const locale = legalLocale(searchParams);
  return (
    <AppPrivacyPage
      app={app}
      effectiveDate="2027-01-03"
      kind="deletion"
      locale={locale}
    >
      {locale === "en" ? <English /> : <Korean />}
    </AppPrivacyPage>
  );
}

// Same text as web/delete/index.html in the Took app repository. Change both together.
function Korean() {
  return (
    <>
      <h2>앱에서 지우기</h2>
      <p>
        아래쪽 탭의 &quot;마이 페이지&quot;로 가서 오른쪽 위 톱니바퀴(설정)를
        누른 뒤, &quot;계정 삭제&quot;를 누르세요.
      </p>
      <h2>앱이 없을 때</h2>
      <p>
        <a href="mailto:work.johnhan@gmail.com">work.johnhan@gmail.com</a>로
        제목에 &quot;툭! 계정 삭제&quot;라고 적어 보내 주세요. 가입할 때 쓴
        로그인 방법(카카오, Google, Apple)과 닉네임을 함께 적어 주세요. 본인인지
        확인한 뒤 30일 안에 지웁니다.
      </p>
      <h2>지우는 것</h2>
      <p>
        로그인 계정, 닉네임, 프로필 사진, 댓글, 푸시 토큰, 받은 알림, 로그인
        기록, 동의 기록, 앱에서 쓰는 언어, 친구 코드, 친구 관계와 친구 요청,
        스토리, 좋아요, 스토리를 본 기록, 친구에게 그려 준 그림, 친구가 그려 준
        그림, 신고와 차단 기록, 내가 그린 그림과 쓴 글을 지웁니다. 되돌릴 수
        없어요. 친구들이 아직 하고 있는 게임의 그림은 그 게임이 끝난 뒤, 늦어도
        30일 안에 지웁니다. 계정을 지운 뒤 14일이 지나도 끝나지 않는 릴레이는
        닫고 지웁니다.
      </p>
      <h2>남는 것</h2>
      <p>
        친구들의 그림과 게임 기록, 이름을 알 수 없게 한 투표와 참가 기록, 그룹의
        지역 시간은 남습니다. 다른 사람에게는 이름 자리에 &quot;탈퇴한
        친구&quot;, 그림과 글 자리에 &quot;지운 그림이에요&quot;와 &quot;지운
        글이에요&quot;가 보여요. 자세한 내용은{" "}
        <Link href="/apps/took/privacy">개인정보처리방침</Link>에 있어요.
      </p>
    </>
  );
}

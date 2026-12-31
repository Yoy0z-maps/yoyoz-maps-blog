import type { Metadata } from "next";
import Link from "next/link";
import {
  AppPrivacyPage,
  termsMetadata,
} from "@/components/apps/AppPrivacyPage";
import { apps } from "@/constant/apps";
import { legalLocale, type LegalPageProps } from "@/constant/legal";
import English from "./English";

const app = apps.find((app) => app.slug === "took")!;

export function generateMetadata({ searchParams }: LegalPageProps): Metadata {
  return termsMetadata(app, app.terms!, legalLocale(searchParams));
}

export default function TermsPage({ searchParams }: LegalPageProps) {
  const locale = legalLocale(searchParams);
  return (
    <AppPrivacyPage
      app={app}
      effectiveDate="2027-01-03"
      kind="terms"
      locale={locale}
    >
      {locale === "en" ? <English /> : <Korean />}
    </AppPrivacyPage>
  );
}

// Same text as web/terms/index.html in the Took app repository. Change both together.
function Korean() {
  return (
    <>
      <h2>1. 약관의 목적</h2>
      <p>
        이 약관은 한요한(이하 &quot;운영자&quot;)가 제공하는 앱
        &quot;툭!&quot;(이하 &quot;서비스&quot;)을 쓰는 조건과 운영자와 이용자의
        권리, 의무를 정합니다.
      </p>
      <h2>2. 가입</h2>
      <p>
        만 14세 이상이면 카카오, Google, Apple 계정으로 가입할 수 있습니다.
        가입할 때 이 약관에 동의해야 합니다. 개인정보를 어떻게 다루는지는{" "}
        <Link href="/apps/took/privacy">개인정보처리방침</Link>에 있습니다.
      </p>
      <h2>3. 서비스의 내용</h2>
      <ul>
        <li>
          친구끼리 그룹을 만들어 그림 릴레이, 그림 대결, 4초 챌린지, 라이어
          게임을 합니다.
        </li>
        <li>
          같은 그룹의 사람은 서로의 닉네임, 프로필 사진, 그림, 글, 게임 결과를
          볼 수 있습니다. 투표가 끝나기 전에는 누가 그렸는지 보이지 않습니다.
        </li>
        <li>
          친구를 맺어 서로의 그림과 스토리를 보고, 좋아요와 댓글을 남기고,
          친구를 그려 줄 수 있습니다. 스토리는 24시간 동안 보이고, 하이라이트로
          남기면 계속 보입니다.
        </li>
        <li>
          스토리에 글자, 이모지, GIF를 붙일 수 있습니다. GIF와 스티커는 만 18세
          이상만 쓰고 볼 수 있습니다. 이 콘텐츠는 KLIPY가 제공하며{" "}
          <a href="https://klipy.com/support/terms-services">KLIPY의 약관</a>이
          함께 적용됩니다. GIF와 스티커를 고르는 화면에는 광고에 동의한
          이용자에게 광고가 나올 수 있습니다.
        </li>
        <li>
          릴레이와 게임에서 그린 그림(4초 챌린지는 빼고)은 끝난 뒤 내 마이
          페이지에 올라가고 <strong>친구의 메인에 기본으로 공유됩니다.</strong>{" "}
          그 그룹에 없는 친구도 볼 수 있습니다. 메인 공유는 그림마다 또는
          그룹마다 끌 수 있습니다.
        </li>
        <li>
          제시어는 AI로 만들고 운영자가 확인합니다. 그림 대결의 한 표와 4초
          챌린지의 점수, 코멘트는 AI &quot;툭AI&quot;가 재미로 만든 것이며
          사람의 평가가 아닙니다. 그린 사람이 모두 이 안내를 확인하고 동의한
          판에만 참여합니다. 방장은 그룹에서 툭AI를 끌 수 있습니다. 릴레이의
          마지막 답이 제시어와 똑같지 않아도 툭AI가 뜻이 비슷하다고 보면
          정답으로 할 수 있습니다.
        </li>
      </ul>
      <h2>4. 그림과 글의 권리</h2>
      <ul>
        <li>
          그림과 글의 저작권은 만든 사람에게 있습니다. 4초 챌린지처럼 여럿이
          함께 만든 그림의 권리는 함께 만든 사람들에게 있습니다.
        </li>
        <li>
          이용자는 서비스를 보여 주고 저장하는 데 필요한 범위에서 운영자가
          그림과 글을 쓰는 것을 허락합니다. 운영자는 이용자의 그림을 광고에 쓰지
          않습니다.
        </li>
      </ul>
      <h2>5. 공유 카드</h2>
      <ul>
        <li>
          이용자는 <strong>자기가 그린 그림</strong>과{" "}
          <strong>게임의 최종 결과물</strong>을 카드로 만들어 앱 밖에 공유할 수
          있습니다.
        </li>
        <li>
          최종 결과물은 그림 대결의 우승작, 4초 챌린지의 완성작, 라이어 게임의
          결과입니다.{" "}
          <strong>여기에는 다른 사람이 그린 그림이 들어갈 수 있습니다.</strong>{" "}
          게임에 참가하면 내 그림이 최종 결과물로 같은 그룹의 사람에게 공유될 수
          있다는 것에 동의하는 것입니다.
        </li>
        <li>
          카드에는 닉네임과 그룹 이름을 기본으로 넣지 않습니다. 다른 사람이
          원하지 않으면 공유한 카드를 지워 주세요.
        </li>
      </ul>
      <h2>6. 하면 안 되는 일</h2>
      <ul>
        <li>
          남을 괴롭히거나 차별하는 그림, 스토리, 글, 음란하거나 폭력적인 그림,
          스토리, 글을 올리는 일
        </li>
        <li>다른 사람의 개인정보를 적거나 권리를 침해하는 일</li>
        <li>서비스를 망가뜨리거나 정상적이지 않은 방법으로 쓰는 일</li>
      </ul>
      <p>
        서비스는 금지어가 든 글과 선정적이거나 폭력적이거나 자해를 담은 그림과
        프로필 사진을 올리기 전에 자동으로 막을 수 있습니다. 자동 확인은 틀릴 수
        있으며, 막히면 고치거나 다시 그려 올릴 수 있습니다.
      </p>
      <p>
        이런 그림, 스토리, 글, 댓글, 프로필은 앱에서 신고할 수 있고, 만나고 싶지
        않은 사람은 차단할 수 있습니다. 신고한 내용은 신고한 사람에게 바로
        가려집니다(프로필, 투표 중인 그림, 이어 그려야 하는 그림은 빼고).
        운영자는 신고를 확인해 문제가 되는 내용을 지우거나 이용을 제한할 수
        있고, 만든 사람에게 이유를 알려 드립니다. 아직 하고 있는 릴레이나 게임의
        내용은 끝난 뒤에 지웁니다. 프로필이 문제가 되면 프로필 사진을 지우고
        닉네임을 임의의 이름으로 바꿉니다.
      </p>
      <h2>7. 그만 쓰기</h2>
      <p>
        언제든 그룹에서 나가거나 앱의 마이 페이지 오른쪽 위 설정에 있는
        &quot;계정 삭제&quot;에서 계정을 지울 수 있습니다. 앱을 쓸 수 없으면{" "}
        <Link href="/apps/took/delete-account">계정 삭제 안내</Link>대로
        이메일로 요청해 주세요.
      </p>
      <ul>
        <li>
          계정을 지우면 로그인 계정, 닉네임, 프로필 사진, 친구 관계, 스토리,
          좋아요, 댓글, 내가 그린 그림과 쓴 글을 지우며 되돌릴 수 없습니다. 끝난
          게임에서도 내 그림이 빠지고, 이름 자리에는 &quot;탈퇴한 친구&quot;가
          보입니다.
        </li>
        <li>
          친구들이 아직 하고 있는 게임의 그림은 그 게임이 끝난 뒤에 지웁니다.
          자세한 기간은 <Link href="/apps/took/privacy">개인정보처리방침</Link>
          에 있습니다.
        </li>
        <li>
          친구들의 그림과 게임 기록, 이름을 알 수 없게 한 투표 결과는 남습니다.
          친구가 이미 앱 밖에 저장하거나 공유한 카드는 운영자가 지울 수
          없습니다.
        </li>
      </ul>
      <h2>8. 서비스의 변경과 책임</h2>
      <p>
        운영자는 서비스를 바꾸거나 멈출 때 앱에서 미리 알립니다. 급한 장애처럼
        미리 알릴 수 없을 때는 뒤에 알립니다. 서비스는 무료이며, 운영자는 고의나
        중대한 잘못이 없는 한 무료 서비스에서 생긴 손해를 책임지지 않습니다.
        법에서 정한 이용자의 권리는 제한하지 않습니다.
      </p>
      <h2>9. 약관의 변경</h2>
      <p>
        약관을 바꾸면 시행 7일 전부터, 이용자에게 불리하면 30일 전부터 앱에서
        알리고 다시 동의를 받습니다.
      </p>
      <h2>10. 준거법과 문의</h2>
      <p>
        이 약관은 대한민국 법을 따릅니다. 문의:{" "}
        <a href="mailto:work.johnhan@gmail.com">work.johnhan@gmail.com</a>
      </p>
      <p>
        상호: 한요한 · 대표자: 한요한 · 사업자등록번호: 854-75-00685 · 이메일:{" "}
        <a href="mailto:work.johnhan@gmail.com">work.johnhan@gmail.com</a>
      </p>
    </>
  );
}

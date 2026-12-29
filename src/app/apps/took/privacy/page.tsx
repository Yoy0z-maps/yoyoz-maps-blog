import type { Metadata } from "next";
import Link from "next/link";
import {
  AppPrivacyPage,
  privacyMetadata,
} from "@/components/apps/AppPrivacyPage";
import styles from "@/components/apps/apps.module.css";
import { apps } from "@/constant/apps";
import { legalLocale, type LegalPageProps } from "@/constant/legal";
import English from "./English";

const app = apps.find((app) => app.slug === "took")!;

export function generateMetadata({ searchParams }: LegalPageProps): Metadata {
  return privacyMetadata(app, legalLocale(searchParams));
}

export default function PrivacyPage({ searchParams }: LegalPageProps) {
  const locale = legalLocale(searchParams);
  return (
    <AppPrivacyPage
      app={app}
      effectiveDate="2027-01-03"
      kind="privacy"
      locale={locale}
    >
      {locale === "en" ? <English /> : <Korean />}
    </AppPrivacyPage>
  );
}

// Same text as web/privacy/index.html in the Took app repository. Change both together.
function Korean() {
  return (
    <>
      <p>
        한요한(이하 &quot;운영자&quot;)는 앱 &quot;툭!&quot; 이용자의 개인정보를
        아래와 같이 다룹니다.
      </p>
      <h2>1. 다루는 개인정보와 목적</h2>
      <div className={styles.legalTable}>
        <table>
          <thead>
            <tr>
              <th>항목</th>
              <th>목적</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                카카오, Google, Apple 로그인 계정의 식별 번호. Google과 Apple은
                이메일도 포함. 로그인 제공자가 함께 주는 이름과 프로필 사진 주소
              </td>
              <td>가입과 로그인, 본인 확인</td>
            </tr>
            <tr>
              <td>닉네임, 프로필 사진(선택)</td>
              <td>같은 그룹의 친구에게 나를 보여 주기</td>
            </tr>
            <tr>
              <td>그림, 글, 댓글, 투표, 점수, 게임 기록, 신고 내용</td>
              <td>게임 진행과 결과 보여 주기, 신고 처리</td>
            </tr>
            <tr>
              <td>알림을 받을 기기의 푸시 토큰(선택)</td>
              <td>내 차례와 결과 알리기</td>
            </tr>
            <tr>
              <td>앱에서 쓰는 언어</td>
              <td>
                알림, 제시어, 오류 안내, 툭AI 코멘트를 그 언어로 보여 주기
              </td>
            </tr>
            <tr>
              <td>
                그룹의 지역 시간(그룹을 만들 때 만든 사람의 기기에 설정된
                시간대)
              </td>
              <td>
                매일 게임을 여는 시각과 마감 정하기, 툭AI를 쓸 수 있는 지역인지
                확인
              </td>
            </tr>
            <tr>
              <td>약관과 툭AI 동의 여부, 동의한 시각</td>
              <td>동의 확인</td>
            </tr>
            <tr>
              <td>접속 기록(IP 주소, 시각)</td>
              <td>장애와 부정 이용 확인</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>만 14세 미만은 가입할 수 없습니다. 광고용 추적은 하지 않습니다.</p>
      <h2>2. 보관 기간</h2>
      <p>
        계정을 삭제할 때까지 보관합니다. 계정을 삭제하면 로그인 계정, 닉네임,
        프로필 사진, 댓글, 푸시 토큰, 받은 알림, 로그인 기록, 동의 기록, 앱에서
        쓰는 언어와 끝난 게임의 그림, 글을 바로 지웁니다. 친구들이 아직 하고
        있는 게임에 낸 그림과 글은 그 게임이 끝난 뒤에 지우고(계정을 지운 뒤
        14일이 지나도 끝나지 않는 릴레이는 닫고 지웁니다), 백업에 남은 사본까지
        늦어도 30일 안에 지웁니다. 투표와 참가 기록은 누구인지 알 수 없게 바꾼
        뒤 남깁니다. 그룹의 지역 시간은 그룹의 설정이라, 그룹을 만든 사람이
        계정을 지워도 그룹이 있는 동안 남습니다. 친구들에게는 이름 자리에
        &quot;탈퇴한 친구&quot;, 그림과 글 자리에 &quot;지운 그림이에요&quot;와
        &quot;지운 글이에요&quot;가 보입니다. 법에서 보관하라고 정한 기록은 그
        기간 동안만 따로 보관합니다.
      </p>
      <h2>3. 다른 이용자에게 보이는 정보</h2>
      <p>
        닉네임, 프로필 사진, 그림, 글, 게임 결과는 같은 그룹의 친구에게
        보입니다. 친구는 게임의 최종 결과물을 카드로 만들어 앱 밖에 공유할 수
        있고, 여기에는 내가 그린 그림이 들어갈 수 있습니다. 카드에는 닉네임과
        그룹 이름을 기본으로 넣지 않습니다.
      </p>
      <h2>4. 처리를 맡기는 곳과 국외 이전</h2>
      <p>
        운영자는 개인정보를 팔지 않으며, 서비스를 제공하는 데 필요한 일을 아래
        회사에 맡깁니다.
      </p>
      <div className={styles.legalTable}>
        <table>
          <thead>
            <tr>
              <th>받는 곳과 나라</th>
              <th>맡기는 일</th>
              <th>항목</th>
              <th>시기와 방법</th>
              <th>보관 기간</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                Supabase Inc. (미국 회사, 데이터는 대한민국 서울 리전에 저장)
                <br />
                privacy@supabase.com
              </td>
              <td>로그인, 데이터베이스, 그림 저장, 서버 운영</td>
              <td>1번의 모든 항목</td>
              <td>앱을 쓸 때마다 암호화된 통신으로 전송</td>
              <td>계정 삭제 또는 계약 종료까지</td>
            </tr>
            <tr>
              <td>
                650 Industries, Inc. (Expo, 미국)
                <br />
                <a href="https://expo.dev/contact">expo.dev/contact</a>
              </td>
              <td>푸시 알림 전달. Apple과 Google의 알림 서비스를 거칩니다.</td>
              <td>
                푸시 토큰, 알림 문구(친구 닉네임, 그룹 이름이 들어갈 수 있음)
              </td>
              <td>알림을 보낼 때 암호화된 통신으로 전송</td>
              <td>전달을 마칠 때까지</td>
            </tr>
            <tr>
              <td>
                <strong>OpenAI (미국)</strong>
                <br />
                privacy@openai.com
              </td>
              <td>
                툭AI가 그림을 고르고, 점수와 코멘트를 만들고, 릴레이의 마지막
                답이 제시어와 비슷한지 판정하기
              </td>
              <td>
                게임에서 낸 그림과 제시어, 릴레이의 마지막에 적은 답, 코멘트를
                쓸 언어(누가 어떤 언어를 쓰는지는 보내지 않습니다).{" "}
                <strong>
                  이름, 닉네임, 이메일, 프로필 사진, 그룹 이름은 보내지
                  않습니다.
                </strong>
              </td>
              <td>
                그림을 모두 낸 뒤 암호화된 통신으로 전송(그림 대결은 투표하는
                동안, 4초 챌린지는 끝날 때). 적은 답은 제출할 때
              </td>
              <td>
                악용을 막기 위한 기록으로 최대 30일. AI를 학습시키는 데 쓰지
                않습니다.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>5. 툭AI에 그림과 답을 보내는 것에 대하여</h2>
      <p>
        로그인 화면에서 그림과 릴레이의 마지막에 적은 답을 OpenAI(미국)로
        보낸다고 알리고, 계속하면 동의한 것으로 봅니다. 이미 로그인한
        이용자에게는 앱에서 한 번 알리고, 전에 동의하지 않은 내용은 그 뒤에만
        보냅니다. 원하지 않으면 방장에게 그룹의 툭AI를 꺼 달라고 하거나, 아래
        연락처로 동의를 거둘 수 있습니다. 거둔 뒤에는 내가 그린 판에 툭AI가
        참여하지 않고, 내가 적은 답도 보내지 않습니다. 거두어도 앱은 그대로 쓸
        수 있습니다. 그림이나 답에 이름이나 얼굴처럼 누구인지 알 수 있는 내용을
        넣지 말아 주세요.
      </p>
      <p>
        푸시 알림을 원하지 않으면 기기 설정에서 끌 수 있습니다. 로그인과 저장에
        필요한 이전은 거부하면 서비스를 쓸 수 없으므로, 원하지 않으면 계정을
        삭제해 주세요.
      </p>
      <h2>6. 지우는 방법</h2>
      <p>
        앱의 프로필 화면 맨 아래 &quot;계정 삭제&quot;에서 직접 지울 수
        있습니다. 앱을 쓸 수 없으면{" "}
        <Link href="/apps/took/delete-account">계정 삭제 안내</Link>를 봐
        주세요. 보관할 필요가 없어진 정보는 데이터베이스와 저장소에서 되살릴 수
        없게 지웁니다.
      </p>
      <h2>7. 이용자의 권리</h2>
      <p>
        언제든 자기 개인정보를 보거나, 고치거나, 지우거나, 처리를 멈추라고
        요청할 수 있습니다. 프로필 사진은 앱에서 바로 바꾸고 계정도 앱에서 지울
        수 있으며, 나머지는 아래 연락처로 요청해 주세요.
      </p>
      <h2>8. 안전하게 지키는 방법</h2>
      <p>
        모든 통신을 암호화하고, 데이터베이스는 서버만 읽을 수 있게 막으며,
        그림은 권한을 확인한 뒤에만 보여 줍니다.
      </p>
      <h2>9. 개인정보 보호책임자와 문의</h2>
      <p>
        책임자: 한요한 · 연락처:{" "}
        <a href="mailto:work.johnhan@gmail.com">work.johnhan@gmail.com</a>
      </p>
      <p>
        상호: 한요한 · 대표자: 한요한 · 사업자등록번호: 854-75-00685 · 이메일:{" "}
        <a href="mailto:work.johnhan@gmail.com">work.johnhan@gmail.com</a>
      </p>
      <p>
        개인정보 침해에 대한 상담은 개인정보침해신고센터(privacy.kisa.or.kr,
        국번 없이 118)와 개인정보분쟁조정위원회(www.kopico.go.kr,
        1833-6972)에서도 받을 수 있습니다.
      </p>
      <h2>10. 방침의 변경</h2>
      <p>내용이 바뀌면 시행 7일 전부터 앱이나 이 페이지에서 알립니다.</p>
    </>
  );
}

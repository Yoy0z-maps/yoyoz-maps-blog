/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { compressGuestbookImage } from "@/lib/guestbook/compress";
import { MdRefresh } from "react-icons/md";
import type { GuestbookEntry } from "@/lib/guestbook/schema";
import { useLang } from "../i18n";
import { AppIcon } from "../icons";
import styles from "./Guestbook.module.css";

const copy = {
  ko: { attach: "프로필 이미지 선택 (선택)", imageRemove: "이미지 선택 취소", compressing: "이미지 압축 중…", imageError: "20MB 이하 JPG·PNG·WebP 이미지를 선택해주세요.", imageAlt: "프로필 이미지", password: "비밀번호 (4~128자)", edit: "수정", remove: "삭제", cancel: "취소", confirm: "삭제하기", update: "수정 저장", wrong: "비밀번호가 일치하지 않습니다.", deleteHint: "작성 비밀번호 또는 관리자 비밀번호로 삭제할 수 있습니다. 삭제하면 복구할 수 없습니다.", editHint: "작성할 때 등록한 비밀번호로만 수정할 수 있습니다.", title: "다녀간 흔적을 남겨주세요", intro: "이 작은 데스크톱에 찾아온 당신의 이야기가 궁금해요.", name: "닉네임", message: "메시지", placeholder: "반가운 인사, 떠오른 생각, 무엇이든 좋아요.", send: "방명록 남기기", sending: "저장 중…", saved: "서버에 저장했어요. 들러주셔서 고마워요!", note: "모든 방문자에게 공개되며 서버에 저장됩니다.", list: "방문자들의 이야기", empty: "아직 조용하네요. 첫 인사를 남겨주세요!", loading: "방명록을 불러오는 중…", error: "서버에 연결하지 못했어요. 잠시 후 다시 시도해주세요.", refresh: "새로 고침", more: "더 보기" },
  en: { attach: "Profile image (optional)", imageRemove: "Remove image", compressing: "Compressing image…", imageError: "Choose a JPG, PNG or WebP image under 20 MB.", imageAlt: "Profile image", password: "Password (4–128 characters)", edit: "Edit", remove: "Delete", cancel: "Cancel", confirm: "Delete entry", update: "Save changes", wrong: "Incorrect password.", deleteHint: "Use the entry password or admin password. Deletion is permanent.", editHint: "Only the original entry password can authorize edits.", title: "Leave a little hello", intro: "A small desktop, a place for your story.", name: "Nickname", message: "Message", placeholder: "Say hello, share a thought, make yourself at home.", send: "Sign guestbook", sending: "Saving…", saved: "Saved to the server. Thanks for stopping by!", note: "Entries are public and saved on the server.", list: "Notes from visitors", empty: "It's quiet here. Be the first to say hello!", loading: "Loading entries…", error: "Couldn't connect to the server. Please try again.", refresh: "Refresh", more: "Load more" },
  zh: { attach: "选择头像（可选）", imageRemove: "移除图片", compressing: "正在压缩图片…", imageError: "请选择小于20MB的JPG、PNG或WebP图片。", imageAlt: "头像", password: "密码（4–128位）", edit: "编辑", remove: "删除", cancel: "取消", confirm: "确认删除", update: "保存修改", wrong: "密码不正确。", deleteHint: "使用留言密码或管理员密码删除，删除后无法恢复。", editHint: "只能使用发布时的密码修改。", title: "留下你的足迹", intro: "在这个小小的桌面上，分享你的故事。", name: "昵称", message: "留言", placeholder: "打个招呼，分享你的想法。", send: "提交留言", sending: "保存中…", saved: "已保存到服务器，谢谢来访！", note: "留言公开显示并保存在服务器上。", list: "访客留言", empty: "还没有留言，来打个招呼吧！", loading: "正在加载…", error: "无法连接服务器，请稍后重试。", refresh: "刷新", more: "加载更多" },
};

export default function Guestbook() {
  const lang = useLang();
  const t = copy[lang];
  const [imageData, setImageData] = useState<string>();
  const [compressing, setCompressing] = useState(false);
  const [imageError, setImageError] = useState(false);
  const imageInput = useRef<HTMLInputElement>(null);
  const imageTask = useRef(0);
  async function selectImage(file?: File) {
    if (!file) return;
    const task = ++imageTask.current;
    setCompressing(true); setImageError(false); setImageData(undefined);
    try {
      const result = await compressGuestbookImage(file);
      if (task === imageTask.current) setImageData(result);
    } catch { if (task === imageTask.current) setImageError(true); }
    finally { if (task === imageTask.current) setCompressing(false); }
  }
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [action, setAction] = useState<{ id: string; mode: "edit" | "delete"; message: string } | null>(null);
  const [actionPassword, setActionPassword] = useState("");
  const [actionError, setActionError] = useState<"password" | "server" | null>(null);
  const [mutating, setMutating] = useState(false);
  const mutationBusy = useRef(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const offset = useRef(0);
  const request = useRef(0);
  const busy = useRef(false);
  const attempt = useRef<{ id: string; name: string; message: string; password: string; imageData?: string }>();

  async function load(more = false) {
    const sequence = ++request.current;
    setLoading(true); setFailed(false);
    try {
      const response = await fetch(`/api/guestbook?offset=${more ? offset.current : 0}`, { cache: "no-store" });
      if (!response.ok) throw new Error();
      const data = await response.json() as { entries: GuestbookEntry[]; hasMore: boolean };
      if (sequence !== request.current) return;
      setEntries(previous => more ? [...previous, ...data.entries.filter(item => !previous.some(old => old.id === item.id))] : data.entries);
      offset.current = (more ? offset.current : 0) + data.entries.length;
      setHasMore(data.hasMore);
    } catch { if (sequence === request.current) setFailed(true); }
    finally { if (sequence === request.current) setLoading(false); }
  }
  useEffect(() => { void load(); return () => { request.current++; }; }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy.current || compressing || !name.trim() || !message.trim()) return;
    busy.current = true;
    setSending(true); setSaveFailed(false); setSaved(false);
    const values = { name: name.trim(), message: message.trim(), password, imageData };
    if (!attempt.current || attempt.current.name !== values.name || attempt.current.message !== values.message || attempt.current.password !== password || attempt.current.imageData !== imageData) {
      attempt.current = { ...values, id: crypto.randomUUID() };
    }
    try {
      const response = await fetch("/api/guestbook", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(attempt.current) });
      if (!response.ok) throw new Error();
      setMessage(""); setPassword(""); setImageData(undefined); if (imageInput.current) imageInput.current.value = ""; attempt.current = undefined; setSaved(true);
      await load();
    } catch { setSaveFailed(true); }
    finally { busy.current = false; setSending(false); }
  }

  async function mutate(event: FormEvent) {
    event.preventDefault();
    if (!action || mutationBusy.current) return;
    mutationBusy.current = true; setMutating(true); setActionError(null);
    try {
      const response = await fetch("/api/guestbook", {
        method: action.mode === "edit" ? "PATCH" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: action.id, password: actionPassword, message: action.message }),
      });
      if (!response.ok) { setActionError(response.status === 403 ? "password" : "server"); return; }
      setAction(null); setActionPassword(""); await load();
    } catch { setActionError("server"); }
    finally { mutationBusy.current = false; setMutating(false); }
  }
  function openAction(entry: GuestbookEntry, mode: "edit" | "delete") {
    setAction({ id: entry.id, mode, message: entry.message }); setActionPassword(""); setActionError(null);
  }

  return <div className={styles.app}>
    <header className={styles.intro}><AppIcon app="guestbook" size={36} /><div><h1>{t.title}</h1></div></header>
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.fields}><label>{t.name}<input required maxLength={30} value={name} disabled={sending} autoComplete="nickname" onChange={event => { setName(event.target.value); setSaved(false); }} /></label>
      <label>{t.password}<input type="password" required minLength={4} maxLength={128} value={password} disabled={sending} autoComplete="new-password" onChange={event => setPassword(event.target.value)} /></label></div>
      <label>{t.message}<textarea required maxLength={1000} rows={2} value={message} disabled={sending} placeholder={t.placeholder} onChange={event => { setMessage(event.target.value); setSaved(false); }} /></label>
      <div className={styles.count}>{message.length} / 1000</div>
      <div className={styles.attachment}>
        <input ref={imageInput} type="file" accept="image/jpeg,image/png,image/webp" hidden aria-label={t.attach} disabled={sending || compressing} onChange={event => void selectImage(event.target.files?.[0])} />
        <button type="button" disabled={sending || compressing} onClick={() => imageInput.current?.click()}>{compressing ? t.compressing : t.attach}</button>
        {imageData && <><img src={imageData} alt={t.imageAlt} className={styles.preview} /><button type="button" disabled={sending} onClick={() => { setImageData(undefined); if (imageInput.current) imageInput.current.value = ""; }}>{t.imageRemove}</button></>}
        {imageError && <p role="alert">{t.imageError}</p>}
      </div>
      <div className={styles.actions}><p>{t.note}</p><button disabled={sending || compressing || !name.trim() || !message.trim() || password.length < 4} type="submit">{sending ? t.sending : t.send}</button></div>
      <div aria-live="polite">{saved && <p className={styles.success}>{t.saved}</p>}{saveFailed && <p role="alert">{t.error}</p>}</div>
    </form>
    <section className={styles.entries} aria-busy={loading}>
      <div className={styles.listHeader}><h2>{t.list}</h2><button type="button" aria-label={t.refresh} title={t.refresh} disabled={loading || sending} onClick={() => void load()}><MdRefresh size={22} /></button></div>
      {failed && <p role="alert">{t.error} <button onClick={() => void load()}>{t.refresh}</button></p>}
      {!loading && !failed && entries.length === 0 && <p className={styles.empty}>{t.empty}</p>}
      {entries.map(entry => <article key={entry.id} className={styles.entry}><div className={styles.avatar} aria-hidden>{Array.from(entry.name)[0]}{entry.image && <img src={`/api/guestbook/image/${entry.id}`} alt="" width={38} height={38} loading="lazy" decoding="async" onError={event => { event.currentTarget.style.display = "none"; }} />}</div><div className={styles.entryBody}><div className={styles.byline}><strong>{entry.name}</strong><time dateTime={entry.createdAt}>{new Date(entry.createdAt).toLocaleString(lang === "ko" ? "ko-KR" : lang === "zh" ? "zh-CN" : "en-US", { dateStyle: "medium", timeStyle: "short" })}</time><div className={styles.entryActions}><button disabled={mutating} onClick={() => openAction(entry, "edit")}>{t.edit}</button><button disabled={mutating} onClick={() => openAction(entry, "delete")}>{t.remove}</button></div></div><p>{entry.message}</p>
        {action?.id === entry.id && <form className={`${styles.form} ${styles.actionForm}`} onSubmit={mutate}>
          <p className={styles.hint}>{action.mode === "edit" ? t.editHint : t.deleteHint}</p>
          {action.mode === "edit" && <label>{t.message}<textarea required maxLength={1000} rows={3} disabled={mutating} value={action.message} onChange={event => setAction({ ...action, message: event.target.value })} /></label>}
          <label>{t.password}<input autoFocus type="password" autoComplete="off" required minLength={4} maxLength={128} value={actionPassword} disabled={mutating} onChange={event => setActionPassword(event.target.value)} /></label>
          {actionError && <p role="alert">{actionError === "password" ? t.wrong : t.error}</p>}
          <div className={styles.actions}><button type="button" disabled={mutating} onClick={() => { setAction(null); setActionPassword(""); }}>{t.cancel}</button><button disabled={mutating || actionPassword.length < 4 || (action.mode === "edit" && !action.message.trim())}>{mutating ? t.sending : action.mode === "edit" ? t.update : t.confirm}</button></div>
        </form>}
      </div></article>)}
      {loading && <p role="status" className={styles.empty}>{t.loading}</p>}
      {hasMore && !failed && <button className={styles.more} disabled={loading || sending} onClick={() => void load(true)}>{t.more}</button>}
    </section>
  </div>;
}

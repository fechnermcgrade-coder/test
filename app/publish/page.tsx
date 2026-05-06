import Image from "next/image";
import Link from "next/link";
import PublishForm from "./publish-form";

export default function PublishPage() {
  return (
    <>
      <header className="site-header">
        <nav className="nav">
          <Link className="brand" href="/">
            暖心留言板
          </Link>
          <div className="nav-links">
            <Link className="nav-link" href="/">
              首页
            </Link>
            <Link className="nav-link is-active" href="/publish">
              发布留言
            </Link>
          </div>
        </nav>
      </header>

      <main className="page publish-page">
        <section className="form-panel" aria-labelledby="publish-title">
          <div className="form-copy">
            <p className="eyebrow">Write Something</p>
            <h1 id="publish-title">发布一条留言</h1>
            <p className="form-intro">写下今天想分享的温暖片刻，提交后会保存到留言板首页。</p>
          </div>

          <figure className="form-art">
            <Image src="/assets/message-board-hero.png" alt="暖光下的留言便签与桌面文具插画" width={380} height={280} />
          </figure>

          <PublishForm />
        </section>
      </main>
    </>
  );
}

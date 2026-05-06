import Image from "next/image";
import Link from "next/link";
import MessageBoard from "./message-board";

export default function HomePage() {
  return (
    <>
      <header className="site-header">
        <nav className="nav">
          <Link className="brand" href="/">
            暖心留言板
          </Link>
          <div className="nav-links">
            <Link className="nav-link is-active" href="/">
              首页
            </Link>
            <Link className="nav-link" href="/publish">
              发布留言
            </Link>
          </div>
        </nav>
      </header>

      <main className="page">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Message Board</p>
            <h1>把今天的小确幸留在这里</h1>
            <p className="hero-text">
              把轻轻发光的瞬间写下来，让每一条留言都像一张被阳光照到的纸条，被路过的人温柔看见。
            </p>
            <div className="hero-actions">
              <Link className="primary-button" href="/publish">
                去发布留言
              </Link>
              <span className="hero-note">温暖正在抵达留言板</span>
            </div>
          </div>

          <figure className="hero-art">
            <Image
              src="/assets/message-board-hero.png"
              alt="暖光下的留言便签与桌面文具插画"
              width={900}
              height={675}
              priority
            />
          </figure>
        </section>

        <MessageBoard />
      </main>
    </>
  );
}

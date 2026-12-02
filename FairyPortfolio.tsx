import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
interface Props {
    style?: React.CSSProperties
    accent?: string
    portrait?: string
    motion?: number
}
const fairy =
    "https://framerusercontent.com/images/1umx2YdLJMX6DEMZklnMK2fONrU.png?width=463&height=272&kb=210"
function Pencil() {
    return (
        <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
        >
            <path d="m15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15Z" />
        </svg>
    )
}
function Dots({ src }: { src: string }) {
    const ref = React.useRef<HTMLCanvasElement>(null)
    React.useEffect(() => {
        const c = ref.current
        if (!c) return
        const ctx = c.getContext("2d")
        if (!ctx) return
        let frame = 0,
            dead = false
        let points: any[] = []
        const w = 560,
            h = 600
        c.width = w
        c.height = h
        const sample = document.createElement("canvas")
        sample.width = w
        sample.height = h
        const s = sample.getContext("2d")!
        const prepare = () => {
            const pixels = s.getImageData(0, 0, w, h).data
            points = []
            for (let y = 0; y < h; y += 3)
                for (let x = 0; x < w; x += 3) {
                    const i = (y * w + x) * 4
                    if (
                        pixels[i + 3] > 90 &&
                        (pixels[i] < 246 ||
                            pixels[i + 1] < 246 ||
                            pixels[i + 2] < 246)
                    )
                        points.push({
                            x,
                            y,
                            r: pixels[i],
                            g: pixels[i + 1],
                            b: pixels[i + 2],
                            seed: Math.random() * 6.28,
                        })
                }
        }
        if (src) {
            const im = new Image()
            im.crossOrigin = "anonymous"
            im.onload = () => {
                if (dead) return
                const scale = Math.min(520 / im.width, 570 / im.height)
                s.drawImage(
                    im,
                    (w - im.width * scale) / 2,
                    (h - im.height * scale) / 2,
                    im.width * scale,
                    im.height * scale
                )
                prepare()
            }
            im.src = src
        } else {
            s.fillStyle = "#db83a3"
            s.font = "italic 220px Georgia"
            s.textAlign = "center"
            s.fillText("you", 280, 340)
            prepare()
        }
        const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
        const start = performance.now()
        const draw = (now: number) => {
            ctx.clearRect(0, 0, w, h)
            const t = (now - start) / 1000
            const form = reduced ? 1 : Math.min(1, t / 2)
            for (const p of points) {
                const d = (1 - form) * 120
                const x =
                    p.x +
                    Math.cos(p.seed) * d +
                    (reduced ? 0 : Math.sin(t + p.seed) * 1.3)
                const y =
                    p.y +
                    Math.sin(p.seed) * d +
                    (reduced ? 0 : Math.cos(t * 0.7 + p.seed) * 1.5)
                ctx.fillStyle = "rgb(" + p.r + "," + p.g + "," + p.b + ")"
                ctx.beginPath()
                ctx.arc(x, y, 1.15, 0, 6.29)
                ctx.fill()
            }
            if (!reduced) frame = requestAnimationFrame(draw)
        }
        frame = requestAnimationFrame(draw)
        return () => {
            dead = true
            cancelAnimationFrame(frame)
        }
    }, [src])
    return (
        <canvas
            ref={ref}
            aria-label={
                src
                    ? "Your photo rendered as gently animated dots"
                    : "Animated dot portrait placeholder — upload your photo"
            }
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
    )
}
// @framerSupportedLayoutWidth any
// @framerSupportedLayoutHeight auto
export default function FairyPortfolio({
    style,
    accent = "#cf7295",
    portrait = "",
    motion = 1,
}: Props) {
    const [entered, enter] = React.useState(
            RenderTarget.current() === RenderTarget.canvas
        ),
        [zoom, setZoom] = React.useState(false),
        [photo, setPhoto] = React.useState(portrait),
        [menu, setMenu] = React.useState(false),
        [error, setError] = React.useState("")
    const root = React.useRef<HTMLDivElement>(null)
    const input = React.useRef<HTMLInputElement>(null)
    React.useEffect(() => {
        const el = root.current
        if (!el) return
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
        let frame = 0
        const move = (e: PointerEvent) => {
            if (reduce.matches || e.pointerType === "touch") return
            cancelAnimationFrame(frame)
            frame = requestAnimationFrame(() => {
                const r = el.getBoundingClientRect()
                el.style.setProperty(
                    "--mx",
                    String(((e.clientX - r.left) / r.width - 0.5) * motion)
                )
                el.style.setProperty(
                    "--my",
                    String((e.clientY / window.innerHeight - 0.5) * motion)
                )
            })
        }
        const reset = () => {
            el.style.setProperty("--mx", "0")
            el.style.setProperty("--my", "0")
        }
        const scroll = () => {
            if (reduce.matches) return
            const r = el.getBoundingClientRect()
            el.style.setProperty(
                "--travel",
                Math.min(450, Math.max(0, -r.top)) * motion + "px"
            )
        }
        el.addEventListener("pointermove", move, { passive: true })
        el.addEventListener("pointerleave", reset)
        window.addEventListener("scroll", scroll, { passive: true })
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("fp-arrived")
                        observer.unobserve(entry.target)
                    }
                })
            },
            { threshold: 0.08 }
        )
        el.querySelectorAll(".fp-section,.fp-card").forEach((n) =>
            observer.observe(n)
        )
        return () => {
            cancelAnimationFrame(frame)
            el.removeEventListener("pointermove", move)
            el.removeEventListener("pointerleave", reset)
            window.removeEventListener("scroll", scroll)
            observer.disconnect()
        }
    }, [entered, motion])
    React.useEffect(() => {
        setPhoto(portrait)
        try {
            const saved = localStorage.getItem("tanishq-portrait")
            if (!portrait && saved) setPhoto(saved)
        } catch {}
    }, [portrait])
    React.useEffect(() => {
        if (!zoom) return
        const timer = setTimeout(() => enter(true), 1400)
        return () => clearTimeout(timer)
    }, [zoom])
    const upload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0]
        if (!f) return
        if (!f.type.startsWith("image/")) {
            setError("Please choose an image.")
            return
        }
        const reader = new FileReader()
        reader.onload = () => {
            const im = new Image()
            im.onload = () => {
                const c = document.createElement("canvas")
                const ratio = Math.min(1, 1400 / Math.max(im.width, im.height))
                c.width = im.width * ratio
                c.height = im.height * ratio
                c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height)
                const url = c.toDataURL("image/png")
                setPhoto(url)
                setError("")
                try {
                    localStorage.setItem("tanishq-portrait", url)
                } catch {
                    setError(
                        "Photo loaded for this visit; browser storage is full."
                    )
                }
            }
            im.src = String(reader.result)
        }
        reader.readAsDataURL(f)
    }
    const section = (
        id: string,
        kicker: string,
        title: string,
        body: React.ReactNode
    ) => (
        <section id={id} className="fp-section">
            <div className="fp-label">{kicker}</div>
            <h2>{title}</h2>
            {body}
        </section>
    )
    return (
        <div
            ref={root}
            className="fp"
            style={
                {
                    ...style,
                    "--rose": accent,
                    "--mx": 0,
                    "--my": 0,
                    "--travel": "0px",
                    "--strength": motion,
                } as React.CSSProperties
            }
        >
            <style>{`
 @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Nunito:wght@400;500;600;700&display=swap');
 .fp{color:#614354;background:#fff7f8;font:15px/1.7 Nunito, sans-serif;width:100%;overflow:hidden}
 .fp *{box-sizing:border-box}.fp h1,.fp h2,.fp h3,.fp p{margin:0}.fp h1,.fp h2{font-family:'Cormorant Garamond',Georgia,serif;font-weight:500;line-height:1.05}.fp h2{font-size:58px;margin:15px 0 32px}.fp button,.fp a{font:inherit}.fp button,.fp a{ -webkit-tap-highlight-color:transparent}.fp button{cursor:pointer}.fp a{color:inherit;text-decoration:none}.fp a:hover{color:var(--rose)}.fp button:focus-visible,.fp a:focus-visible{outline:3px solid #9e648e;outline-offset:5px}
 .fp-nav{display:flex;align-items:center;justify-content:space-between;padding:24px 5%;border-bottom:1px solid #ebd8df;background:#fff9faf2;position:relative;z-index:3}.fp-logo{font:italic 30px 'Cormorant Garamond',Georgia,serif}.fp-links{display:flex;gap:30px;font-size:12px}.fp-menu{display:none}
 .fp-hero{position:relative;min-height:800px;padding:65px 6% 32px;text-align:center;background:radial-gradient(ellipse at 50% 55%,#f5d2e0 0%,#fff4f7 55%,#fff9f9 100%)}.fp-label{font-size:10px;letter-spacing:3px;text-transform:uppercase;font-weight:700;color:#9a647e}.fp-hero h1{font-size:clamp(65px,9vw,116px);margin:12px 0 10px;letter-spacing:-3px}.fp-hero h1 em{color:var(--rose)}.fp-sub{font-size:12px;letter-spacing:3px;text-transform:uppercase}.fp-portrait{position:relative;width:min(480px,90%);height:420px;margin:0 auto}.fp-pencil{position:absolute;right:10px;bottom:50px;border:1px solid #eac3d3;background:#fffafd;border-radius:50%;width:47px;height:47px;display:grid;place-items:center;color:#a45e80;box-shadow:0 6px 20px #a8658320;z-index:2}.fp-note{font-size:11px;color:#94677e;margin-top:-32px!important;position:relative}.fp-intro{max-width:460px;margin:24px auto!important;font-size:14px}.fp-actions{display:flex;justify-content:center;gap:12px;flex-wrap:wrap}.fp-btn{display:inline-block;padding:12px 25px;border:1px solid #dab4c5;border-radius:40px;background:#fff9fb;color:#805269;transition:transform .3s,box-shadow .3s}.fp-btn:hover{transform:translateY(-4px);box-shadow:0 8px 25px #ad64852b}.fp-btn.primary{background:var(--rose);color:white;border-color:var(--rose)}.fp-ribbon{display:flex;justify-content:center;gap:45px;flex-wrap:wrap;padding:18px 24px;border-block:1px solid #e9cbd7;font-size:10px;letter-spacing:2px;background:#f9e7ef}
 .fp-fairy{position:absolute;width:200px;height:145px;right:6%;top:310px;object-fit:cover;border-radius:12px;transform:rotate(8deg);border:7px solid #fff9fb;box-shadow:0 10px 30px #b6769230;animation:fpfloat 5s ease-in-out infinite}.fp-stamp{position:absolute;left:9%;top:370px;font:italic 26px 'Cormorant Garamond',serif;transform:rotate(-12deg);color:#a76b88}.fp-spark{position:absolute;font-size:34px;color:#d397b3;animation:fpfloat 4s ease-in-out infinite}
 .fp-section{max-width:1080px;margin:auto;padding:90px 32px;border-bottom:1px solid #ecd6e0;scroll-margin-top:24px}.fp-about{display:grid;grid-template-columns:1fr 1fr;gap:80px}.fp-about p{font-size:18px}.fp-small{font-size:12px;color:#9c788a}.fp-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.fp-card{border:1px solid #ead0dc;border-radius:16px;background:#fffcfd;padding:14px;transition:transform .4s}.fp-card:hover{transform:translateY(-8px)}.fp-placeholder{height:210px;border-radius:9px;background:linear-gradient(135deg,#f5e0e9,#f9edf3);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;color:#b1859d;font-size:11px;letter-spacing:1px;border:1px dashed #ddbbce}.fp-num{font:italic 58px 'Cormorant Garamond',serif;color:#c890ab}.fp-card h3{font:600 25px/1.1 'Cormorant Garamond',serif;margin:20px 0 10px}.fp-card p{font-size:12px;min-height:46px}.fp-card small{display:block;margin:20px 0 6px;color:#9c788a}.fp-skills{display:flex;gap:12px;flex-wrap:wrap}.fp-chip{padding:16px 23px;border:1px solid #e7c5d5;border-radius:50%;background:#fcecf3;font-size:14px}.fp-row{display:flex;justify-content:space-between;gap:25px;padding:25px 0;border-top:1px solid #ecd6e0}.fp-row h3{font-size:17px;font-weight:600}.fp-row time{font-size:12px;white-space:nowrap;color:#986e84}.fp-footer{text-align:center;padding:90px 24px 25px;background:linear-gradient(#fff7f8,#f7ddea)}.fp-footer h2{font-style:italic}.fp-footer p{max-width:420px;margin:20px auto 32px}.fp-bottom{display:flex;justify-content:space-between;border-top:1px solid #e3bfd0;padding-top:20px;margin-top:70px;font-size:10px;letter-spacing:1px}
 .fp-portal{min-height:900px;height:100svh;position:relative;display:flex;align-items:center;justify-content:center;flex-direction:column;background:radial-gradient(ellipse at center,#342132,#100d17 60%,#050508);color:#ffe8f2;overflow:hidden;perspective:900px}.fp-stars{position:absolute;inset:-30%;background-image:radial-gradient(1px 1px at 14% 22%,#fff 95%,transparent),radial-gradient(2px 2px at 67% 44%,#efbad4 90%,transparent),radial-gradient(1px 1px at 40% 80%,white 90%,transparent);background-size:177px 197px,247px 267px,317px 257px;animation:fpstars 30s linear infinite}.fp-portal h1{font:italic 64px 'Cormorant Garamond',Georgia,serif;position:relative;text-align:center;margin:22px}.fp-camera{width:330px;height:210px;border:2px solid #eebcd1;border-radius:24px;background:linear-gradient(155deg,#f9d0e1,#d78eae 50%,#e8adc8);box-shadow:inset 0 0 0 7px #f5bfd530,0 35px 80px #ed94c02b,8px 12px 0 #905c77;position:relative;transform:rotate(-8deg);animation:fpfloat 5s ease-in-out infinite;transition:transform 1.3s cubic-bezier(.6,0,.9,.6),opacity 1.3s;flex-shrink:0}.fp-camera.zoom{animation:none;transform:scale(20) rotate(0deg);opacity:0}.fp-lens{position:absolute;right:20px;top:28px;width:155px;height:155px;border-radius:50%;background:repeating-radial-gradient(circle,#c9bec5 0 3px,#f4e5ef 4px 8px,#c89eb6 9px 11px);display:grid;place-items:center;box-shadow:0 4px 9px #71445c66}.fp-glass{width:105px;height:105px;border:9px solid #65405a;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffd3ed,#a374a8 20%,#39344d 50%,#1a1a28 70%);box-shadow:inset 0 0 12px #fbc5ed}.fp-flash{position:absolute;left:28px;top:29px;width:68px;height:18px;border:3px solid #bb899d;border-radius:5px;background:linear-gradient(90deg,#fffbf4,#d3c4b7,#fff)}.fp-brand{position:absolute;left:22px;top:100px;font:600 13px Nunito;letter-spacing:3px;color:#fff0f7}.fp-camera small{position:absolute;bottom:15px;left:20px;font:italic 15px Georgia;color:#805069}.fp-entry{position:relative;margin-top:45px;border:1px solid #e6b1ce;background:#f7d6e5;color:#755069;border-radius:40px;padding:14px 32px}.fp-skip{position:absolute;right:30px;top:25px;color:#edcede;background:none;border:0;font-size:12px}.fp-transition{position:absolute;inset:0;background:#fbe0ee;opacity:0;pointer-events:none;transition:opacity 1.3s}.fp-transition.active{opacity:1}.fp-portal .fp-label{color:#edbdd5}

 .fp{--mx:0;--my:0;--travel:0px}
 .fp-portal{isolation:isolate}
 .fp-orbit{position:absolute;width:640px;height:640px;max-width:140vw;border:1px solid #e9acd02e;border-radius:50%;pointer-events:none;transform:rotateX(65deg) rotateZ(-25deg);box-shadow:0 0 70px #eb92c51c,inset 0 0 55px #eb92c50c}
 .fp-orbit-one{animation:fporbit 24s linear infinite}.fp-orbit-two{width:850px;height:850px;animation:fporbit 35s linear infinite reverse}
 .fp-camera:not(.zoom){transform:perspective(900px) rotateX(calc(var(--my)*-18deg)) rotateY(calc(var(--mx)*28deg)) rotateZ(-8deg);will-change:transform}
 .fp-camera.zoom{transform-origin:70% 52%;transform:perspective(900px) translateZ(700px) scale(14) rotateZ(6deg)}
 .fp-stars{translate:calc(var(--mx)*-35px) calc(var(--my)*-25px)}
 .fp-hero{isolation:isolate;perspective:1200px}
 .fp-hero>h1{position:relative;animation:fpheadline 1.3s cubic-bezier(.2,.8,.2,1) both;translate:calc(var(--mx)*-10px) calc(var(--my)*-6px)}
 .fp-portrait{transform:rotateY(calc(var(--mx)*12deg)) rotateX(calc(var(--my)*-8deg)) translateY(calc(var(--travel)*-.08));transition:transform .2s ease-out}
 .fp-fairy{translate:calc(var(--mx)*-45px) calc(var(--my)*-24px)}
 .fp-stamp{translate:calc(var(--mx)*32px) calc(var(--my)*16px)}
 .fp-dream-glow{position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 30% 40%,#f2bfdd70,transparent 45%),radial-gradient(ellipse at 75% 60%,#e8d3f480,transparent 50%);animation:fpglow 12s ease-in-out infinite alternate}
 .fp-pollen{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:-1}
 .fp-pollen i{position:absolute;width:4px;height:4px;border-radius:50%;background:#e5a8c6;box-shadow:0 0 10px 3px #efb8d04a;animation:fppollen 8s ease-in-out infinite}
 .fp-section.fp-arrived{animation:fpreveal .9s cubic-bezier(.2,.75,.2,1) both}
 .fp-card{transform-style:preserve-3d;transition:transform .55s cubic-bezier(.2,.8,.2,1),box-shadow .55s}
 .fp-card:hover{transform:perspective(1000px) rotateX(3deg) rotateY(-4deg) translateY(-10px);box-shadow:12px 20px 35px #a65e7c21}
 .fp-card img{transition:transform .6s}.fp-card:hover img{transform:scale(1.025)}
 .fp-ribbon{background:linear-gradient(110deg,#f9e7ef,#f4dbe9,#f9e7ef);background-size:200% 100%;animation:fpglow 12s ease-in-out infinite alternate}
 @keyframes fpheadline{from{opacity:0;transform:translateY(30px) rotateX(12deg)}to{opacity:1;transform:none}}
 @keyframes fpreveal{from{opacity:.3;transform:translateY(35px)}to{opacity:1;transform:none}}
 @keyframes fppollen{0%,100%{opacity:.2;transform:translate3d(0,15px,0) scale(.6)}50%{opacity:.9;transform:translate3d(18px,-30px,0) scale(1.3)}}
 @keyframes fpglow{from{background-position:0% 40%;opacity:.65}to{background-position:100% 60%;opacity:1}}
 @keyframes fporbit{from{transform:rotateX(65deg) rotateZ(0deg)}to{transform:rotateX(65deg) rotateZ(360deg)}}
 @media(hover:none){.fp-card:hover{transform:none}.fp-orbit{opacity:.65}}
 @media(prefers-reduced-motion:reduce){.fp-portrait,.fp-camera:not(.zoom),.fp-fairy,.fp-stamp,.fp-stars,.fp-hero>h1{transform:none!important;translate:none!important}.fp-section.fp-arrived{opacity:1}}

 @keyframes fpfloat{50%{translate:0 -13px;rotate:2deg}}@keyframes fpstars{to{transform:translate3d(40px,60px,80px)}}@media(max-width:700px){.fp-portal{min-height:740px}.fp-portal h1{font-size:45px}.fp-camera{scale:.85}.fp-links{display:none}.fp-links.open{display:flex;position:absolute;top:80px;left:0;right:0;flex-direction:column;padding:24px;background:#fff8fb;gap:15px}.fp-menu{display:block;border:1px solid #dfbfce;border-radius:30px;background:transparent;padding:6px 14px}.fp-hero{padding:50px 20px 35px;min-height:850px}.fp-hero h1{letter-spacing:-2px}.fp-portrait{height:380px;width:100%}.fp-fairy{width:108px;height:85px;right:18px;top:390px}.fp-stamp{left:20px;top:350px;font-size:20px;max-width:90px}.fp-ribbon{gap:15px;font-size:8px}.fp-section{padding:64px 24px}.fp h2{font-size:44px}.fp-about{grid-template-columns:1fr;gap:24px}.fp-grid{grid-template-columns:1fr}.fp-row{flex-direction:column;gap:8px}.fp-bottom{gap:20px}.fp-chip{padding:12px 18px}.fp-sub{font-size:10px;letter-spacing:2px}}@media(prefers-reduced-motion:reduce){.fp *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
 `}</style>
            {!entered ? (
                <div className="fp-portal">
                    <div className="fp-stars" />
                    <div className="fp-orbit fp-orbit-one" aria-hidden="true" />
                    <div className="fp-orbit fp-orbit-two" aria-hidden="true" />
                    <button className="fp-skip" onClick={() => enter(true)}>
                        Skip intro
                    </button>
                    <div className="fp-label">
                        A little curiosity. A little magic.
                    </div>
                    <h1>Step into my little world.</h1>
                    <p
                        style={{
                            position: "relative",
                            fontSize: 12,
                            marginBottom: 65,
                            letterSpacing: 2,
                        }}
                    >
                        THROUGH A DIFFERENT LENS
                    </p>
                    <div
                        className={"fp-camera " + (zoom ? "zoom" : "")}
                        aria-label="Pink digital camera"
                    >
                        <div className="fp-flash" />
                        <span className="fp-brand">TANISHQ</span>
                        <div className="fp-lens">
                            <div className="fp-glass" />
                        </div>
                        <small>made of daydreams</small>
                    </div>
                    <button className="fp-entry" onClick={() => setZoom(true)}>
                        Enter my world
                    </button>
                    <p
                        style={{
                            position: "relative",
                            fontSize: 11,
                            marginTop: 20,
                            opacity: 0.65,
                        }}
                    >
                        Robotics, AI, fashion tech & a sprinkle of fairy dust
                    </p>
                    <div
                        className={"fp-transition " + (zoom ? "active" : "")}
                    />
                </div>
            ) : (
                <>
                    <header className="fp-nav">
                        <a href="#home" className="fp-logo">
                            tanishq.
                        </a>
                        <nav className={"fp-links " + (menu ? "open" : "")}>
                            {[
                                "About",
                                "Projects",
                                "Skills",
                                "Journey",
                                "Contact",
                            ].map((n) => (
                                <a
                                    key={n}
                                    href={"#" + n.toLowerCase()}
                                    onClick={(e) => {
                                        e.preventDefault()
                                        setMenu(false)
                                        document
                                            .getElementById(n.toLowerCase())
                                            ?.scrollIntoView({
                                                behavior: window.matchMedia(
                                                    "(prefers-reduced-motion: reduce)"
                                                ).matches
                                                    ? "auto"
                                                    : "smooth",
                                            })
                                    }}
                                >
                                    {n}
                                </a>
                            ))}
                        </nav>
                        <button
                            className="fp-menu"
                            onClick={() => setMenu(!menu)}
                            aria-expanded={menu}
                        >
                            Menu
                        </button>
                        <span className="fp-small">A work in wonder</span>
                    </header>
                    <main>
                        <section id="home" className="fp-hero">
                            <div className="fp-dream-glow" aria-hidden="true" />
                            <div className="fp-pollen" aria-hidden="true">
                                {Array.from({ length: 18 }, (_, i) => (
                                    <i
                                        key={i}
                                        style={{
                                            left: ((i * 37) % 100) + "%",
                                            top: ((i * 23) % 95) + "%",
                                            animationDelay: -i * 0.7 + "s",
                                            animationDuration:
                                                5 + (i % 5) + "s",
                                        }}
                                    />
                                ))}
                            </div>
                            <div className="fp-label">
                                Engineer in the making · Dreamer at heart
                            </div>
                            <h1>
                                Tanishq <em>Arya</em>
                            </h1>
                            <div className="fp-sub">
                                Robotics, AI & Fashion Tech Builder
                            </div>
                            <div className="fp-stamp">
                                a little tech,
                                <br />a little magic.
                            </div>
                            <span
                                className="fp-spark"
                                style={{ left: "22%", top: 230 }}
                            >
                                ✧
                            </span>
                            <span
                                className="fp-spark"
                                style={{ right: "21%", top: 220 }}
                            >
                                ✧
                            </span>
                            <div className="fp-portrait">
                                <Dots src={photo} />
                                <button
                                    className="fp-pencil"
                                    title="Upload your dot portrait"
                                    aria-label="Upload your dot portrait"
                                    onClick={() => input.current?.click()}
                                >
                                    <Pencil />
                                </button>
                                <input
                                    ref={input}
                                    type="file"
                                    accept="image/*"
                                    onChange={upload}
                                    style={{ display: "none" }}
                                />
                            </div>
                            <p className="fp-note">
                                {photo
                                    ? "Your photo, a little more magical."
                                    : "Your portrait belongs here · tap the pencil to upload"}
                            </p>
                            {error && <p role="status">{error}</p>}
                            <img
                                className="fp-fairy"
                                src={fairy}
                                alt="Fairies in a pastel flower garden"
                            />
                            <p className="fp-intro">
                                Building things that move, think, and spark a
                                little wonder. A second-year Automation &
                                Robotics student exploring robotics, AI, and
                                fashion technology—where engineering meets
                                imagination.
                            </p>
                            <div className="fp-actions">
                                <a className="fp-btn primary" href="#projects">
                                    Explore my work
                                </a>
                                <a className="fp-btn" href="#contact">
                                    Say hello
                                </a>
                            </div>
                            <p className="fp-small" style={{ marginTop: 25 }}>
                                SCROLL TO DISCOVER
                            </p>
                        </section>
                        <div className="fp-ribbon">
                            <span>ROBOTICS</span>
                            <span>✧</span>
                            <span>ARTIFICIAL INTELLIGENCE</span>
                            <span>✧</span>
                            <span>FASHION TECHNOLOGY</span>
                            <span>✧</span>
                            <span>A LITTLE IMAGINATION</span>
                        </div>
                        {section(
                            "about",
                            "01 / The person behind the pixels",
                            "Curiosity is my favourite superpower.",
                            <div className="fp-about">
                                <p>
                                    I’m Tanishq, a second-year B.Tech student
                                    who loves turning a “what if” into something
                                    real.
                                </p>
                                <div>
                                    <p style={{ fontSize: 15 }}>
                                        From electronic devices and robotics to
                                        AI applications and fashion technology,
                                        I’m drawn to ideas that bring creativity
                                        and engineering together.
                                    </p>
                                    <p
                                        className="fp-small"
                                        style={{ marginTop: 20 }}
                                    >
                                        LEARNING. EXPERIMENTING. BUILDING.
                                    </p>
                                </div>
                            </div>
                        )}
                        {section(
                            "projects",
                            "02 / Things I’m bringing to life",
                            "My little lab of ideas.",
                            <div className="fp-grid">
                                {[
                                    {
                                        title: "Mecanum Wheel",
                                        image: "https://framerusercontent.com/images/jWXr3OwFKcX3Lm8xqx29rFCIpk.png?width=1280&height=634&kb=1185",
                                        description:
                                            "Designed a mecanum wheel in Fusion 360 with two aluminum hub frames, a center connector, and angled rollers mounted on M3 screws. Each roller sits at 45° so the robot can slide sideways without turning.",
                                        tools: "CAD · FUSION 360",
                                        details: [
                                            "Two aluminum hub frames and a center connector",
                                            "45° rollers mounted on M3 screws",
                                        ],
                                        live: "",
                                        github: "",
                                    },
                                    {
                                        title: "Home Energy Coach",
                                        image: "https://framerusercontent.com/images/5UycDN2ooWwkYErA8xbY6P3gec.png?width=1902&height=927&kb=277",
                                        description:
                                            "Designed and built a responsive, bilingual English & Hindi home electricity dashboard to help households understand monthly usage, identify high-consumption appliances without jargon, and work toward a 10% monthly bill-reduction goal.",
                                        tools: "HTML5 · TAILWIND CSS · JAVASCRIPT · CHART.JS · WEB SPEECH API",
                                        details: [
                                            "8-month dataset with ₹8/unit spend, weather impact, and personalized savings goals",
                                            "Peak (4–10 PM) and off-peak (10 PM–6 AM) guidance with bar, line, and doughnut charts",
                                            "10-block appliance meters, saving simulations, and a daily habit checklist",
                                            "Interactive IoT auto-saver rules and a bilingual voice-enabled AI Coach",
                                        ],
                                        live: "https://tanishq206.github.io/home-energy-coach/",
                                        github: "https://github.com/tanishq206/home-energy-coach",
                                    },
                                    {
                                        title: "Smart Energy & HVAC Forecasting",
                                        image: "https://framerusercontent.com/images/YL4GCDf6baUfmiTfQ3chjwUPATY.png?width=1917&height=926&kb=226",
                                        description:
                                            "Led Team APEX on PS-21 (Electricity Usage Forecast). Built a system to forecast campus electricity load and adjust airflow based on room occupancy, addressing wasted energy and peak-demand penalties.",
                                        tools: "XGBOOST · LOAD FORECASTING · PHYSICS-BASED FEATURES",
                                        details: [
                                            "Trained on 5 years of Delhi weather data and class timetables",
                                            "Body heat, temperature, and humidity features",
                                            "20% airflow in empty rooms while maintaining the 24°C BEE comfort standard",
                                            "Dashboard comparing predicted and actual load",
                                        ],
                                        results:
                                            "Reported results: 432 kWh saved daily (~25.7%); 6.4 kW peak-demand reduction; ~₹8.2 lakh annual savings; ~354 kg CO₂ cut daily.",
                                        live: "https://ggsipu-smart-energy-hvac-demand-forecasting.ai.studio/",
                                        github: "",
                                    },
                                ].map((p, i) => (
                                    <article className="fp-card" key={p.title}>
                                        {p.image ? (
                                            <img
                                                src={p.image}
                                                alt={
                                                    p.title === "Mecanum Wheel"
                                                        ? "Mecanum wheel designed in Fusion 360, showing the hub and angled roller assembly"
                                                        : p.title +
                                                          " dashboard screenshot"
                                                }
                                                style={{
                                                    width: "100%",
                                                    height: 210,
                                                    objectFit: "contain",
                                                    background: "#f9edf3",
                                                    borderRadius: 9,
                                                }}
                                            />
                                        ) : (
                                            <div className="fp-placeholder">
                                                <span className="fp-num">
                                                    0{i + 1}
                                                </span>
                                                <span>
                                                    PROJECT IMAGE TO COME
                                                </span>
                                            </div>
                                        )}
                                        <h3>{p.title}</h3>
                                        <p>{p.description}</p>
                                        <small>{p.tools}</small>
                                        <details
                                            style={{
                                                fontSize: 12,
                                                margin: "14px 0",
                                            }}
                                        >
                                            <summary
                                                style={{
                                                    cursor: "pointer",
                                                    color: "#805269",
                                                }}
                                            >
                                                Explore project details
                                            </summary>
                                            <ul style={{ paddingLeft: 18 }}>
                                                {p.details.map((d) => (
                                                    <li
                                                        key={d}
                                                        style={{ marginTop: 8 }}
                                                    >
                                                        {d}
                                                    </li>
                                                ))}
                                            </ul>
                                            {"results" in p && (
                                                <p style={{ marginTop: 12 }}>
                                                    {p.results}
                                                </p>
                                            )}
                                        </details>
                                        <div
                                            style={{
                                                borderTop: "1px solid #ecd6e0",
                                                paddingTop: 12,
                                                display: "flex",
                                                gap: 10,
                                                flexWrap: "wrap",
                                                fontSize: 11,
                                            }}
                                        >
                                            {p.live && (
                                                <a
                                                    className="fp-btn"
                                                    style={{
                                                        padding: "7px 14px",
                                                    }}
                                                    href={p.live}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    View live project
                                                </a>
                                            )}
                                            {p.github && (
                                                <a
                                                    className="fp-btn"
                                                    style={{
                                                        padding: "7px 14px",
                                                    }}
                                                    href={p.github}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    Source code
                                                </a>
                                            )}
                                            {!p.live && !p.github && (
                                                <span className="fp-small">
                                                    Demo & source links to be
                                                    added
                                                </span>
                                            )}
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                        {section(
                            "skills",
                            "03 / My growing toolkit",
                            "Always a work in progress.",
                            <>
                                <div className="fp-skills">
                                    {[
                                        "CAD and Design",
                                        "Robotics and Control",
                                        "AI / Machine Learning",
                                        "Communication",
                                    ].map((s) => (
                                        <span className="fp-chip" key={s}>
                                            {s}
                                        </span>
                                    ))}
                                </div>
                                <p
                                    className="fp-small"
                                    style={{ marginTop: 24 }}
                                >
                                    Areas I’m exploring and developing through
                                    study and hands-on work.
                                </p>
                            </>
                        )}
                        {section(
                            "journey",
                            "04 / Learning alongside others",
                            "Growing, together.",
                            <>
                                {[
                                    [
                                        "SAE USAR Team CAMBER",
                                        "Design and Simulation Team",
                                        "October 2026–Present",
                                    ],
                                    [
                                        "GGSIPU EDC ACM Student Chapter",
                                        "Cybersecurity Team",
                                        "February–October 2026",
                                    ],
                                ].map(([a, b, c]) => (
                                    <div className="fp-row" key={a}>
                                        <div>
                                            <h3>{a}</h3>
                                            <p className="fp-small">{b}</p>
                                        </div>
                                        <time>{c}</time>
                                    </div>
                                ))}
                            </>
                        )}
                        {section(
                            "education",
                            "05 / Where it all begins",
                            "An engineering chapter.",
                            <div className="fp-row">
                                <div>
                                    <h3>B.Tech in Automation & Robotics</h3>
                                    <p>GGSIPU</p>
                                    <p className="fp-small">
                                        Second-year student
                                    </p>
                                </div>
                                <time>2025–2029</time>
                            </div>
                        )}
                        {section(
                            "certifications",
                            "06 / Little milestones",
                            "More to add to the story.",
                            <div
                                style={{
                                    border: "1px dashed #dab6c9",
                                    borderRadius: 16,
                                    padding: 32,
                                    background: "#fceef4",
                                }}
                            >
                                <h3>Certifications coming soon</h3>
                                <p className="fp-small">
                                    Certification names and credentials will
                                    appear here once provided.
                                </p>
                            </div>
                        )}
                    </main>
                    <footer id="contact" className="fp-footer">
                        <div className="fp-label">
                            07 / Let’s make something wonderful
                        </div>
                        <h2>A spark starts with hello.</h2>
                        <p>
                            Have an idea in robotics, AI, or fashion tech?
                            There’s always room for a little more curiosity.
                        </p>
                        <div className="fp-actions">
                            <span className="fp-btn">Email to be added</span>
                            <span className="fp-btn">
                                Social links coming soon
                            </span>
                        </div>
                        <button
                            onClick={() => {
                                enter(false)
                                setZoom(false)
                            }}
                            className="fp-btn"
                            style={{ marginTop: 30, fontSize: 12 }}
                        >
                            Revisit the camera portal
                        </button>
                        <div className="fp-bottom">
                            <span>© 2026 Tanishq Arya</span>
                            <span>BUILT WITH CURIOSITY & A LITTLE MAGIC</span>
                        </div>
                    </footer>
                </>
            )}
        </div>
    )
}
addPropertyControls(FairyPortfolio, {
    accent: { type: ControlType.Color, title: "Rose", defaultValue: "#cf7295" },
    portrait: { type: ControlType.Image, title: "Portrait" },
    motion: {
        type: ControlType.Number,
        title: "Depth motion",
        defaultValue: 1,
        min: 0,
        max: 2,
        step: 0.1,
    },
})

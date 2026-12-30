// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Three visits, six sweets, then darkness
  const sw = [...$("sw").children];
  function scene(p) {
    const V = [[0.02, 0.24], [0.27, 0.48], [0.51, 0.74]]; let o = 0; V.forEach(([a, b], i) => { const q = Math.min(part(p, a + 0.02, a + 0.07), 1 - part(p, b - 0.04, b)); o = Math.max(o, q); $("v" + i).style.opacity = p > a && p < b + 0.01 ? 1 : 0; $("v" + i).setAttribute("transform", `translate(0 ${Math.abs(Math.sin(p * 60)) * -7})`); });
    const e = o * o * (3 - 2 * o); $("do").setAttribute("transform", `translate(${130 * e * 0.86} 0) scale(${1 - e * 0.86} 1)`); const left = p > 0.65 ? 0 : p > 0.4 ? 2 : p > 0.15 ? 4 : 6; sw.forEach((g, i) => { g.style.opacity = i < left ? 1 : 0; });
    $("bl").style.opacity = V.some(([a]) => p > a - 0.02 && p < a + 0.04) || p > 0.9 ? 1 : 0; const d = part(p, 0.77, 0.81); $("dk").style.opacity = d * 0.78; $("pe").setAttribute("transform", `translate(${(1 - part(p, 0.79, 0.88)) * -380} ${p > 0.88 ? Math.sin(p * 300) * 1.2 : 0})`); $("gl").style.opacity = d; $("ey").style.opacity = 0;
  }
  const AT = [0, 0.26, 0.5, 0.76]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}

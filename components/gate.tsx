import { Mark } from "./mark";

/* Runs before first paint. Home only, once per visit, never with reduced motion or a section link. */
const script = `(()=>{const r=document.documentElement;try{if(sessionStorage.gate||location.hash||matchMedia("(prefers-reduced-motion:reduce)").matches)return;sessionStorage.gate=1}catch{return}
r.dataset.gate="shut";const on=["click","keydown","wheel","touchmove"];const light=e=>r.style.setProperty("--light",e.clientX+"px");
const open=e=>{on.forEach(e=>removeEventListener(e,open));removeEventListener("pointermove",light);clearTimeout(t);r.dataset.gate="open";document.querySelector(".gate").inert=true;setTimeout(()=>{delete r.dataset.gate;r.style.removeProperty("--light");if(e||scrollY)setTimeout(()=>dispatchEvent(new Event("wake")),2300)},1450)};
const t=setTimeout(()=>open(),2600);on.forEach(e=>addEventListener(e,open,{passive:true}));addEventListener("pointermove",light,{passive:true})})()`;

/* Both doors carry the whole picture and show their own half of it. */
const door = (
  <div className="gate-door" aria-hidden="true">
    <div className="gate-face">
      <i />
      <Mark />
    </div>
  </div>
);

export function Gate() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <div className="gate">
        <svg width="0" height="0" aria-hidden="true">
          <linearGradient id="gate-gold" gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="100" y2="80">
            <stop stopColor="#fff3d3" />
            <stop offset=".3" stopColor="#e8bf78" />
            <stop offset=".52" stopColor="#a8752c" />
            <stop offset=".68" stopColor="#f6d79b" />
            <stop offset="1" stopColor="#b98638" />
          </linearGradient>
        </svg>
        {door}
        {door}
        <button type="button">
          <svg aria-hidden="true" width="18" height="20" viewBox="0 0 18 20" fill="none" stroke="currentColor" strokeWidth="2">
            <path className="gate-shackle" d="M5 9V6a4 4 0 0 1 8 0v3" />
            <rect x="2" y="9" width="14" height="10" rx="2.5" fill="currentColor" stroke="none" />
          </svg>
          Unlock
        </button>
      </div>
    </>
  );
}

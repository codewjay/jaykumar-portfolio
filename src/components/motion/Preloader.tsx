/**
 * First-visit intro: the name unmasks, then two black panels part to reveal the page.
 * Pure CSS so it can never trap the page; shown once per session (see the head script in
 * the layout) and never to visitors who prefer reduced motion.
 */
export function Preloader() {
  return (
    <div className="preloader" aria-hidden="true">
      <span className="preloader__panel preloader__panel--l" />
      <span className="preloader__panel preloader__panel--r" />
      <span className="preloader__mark">
        <span className="preloader__jk">JK</span>
        <span className="preloader__mask">
          <span>Jay Kumar — portfolio</span>
        </span>
      </span>
    </div>
  )
}

/** Runs before first paint: marks JS as available, decides on the intro, and arms a safety net. */
export const headScript = `(function(){var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('jk-seen')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('seen')}else{sessionStorage.setItem('jk-seen','1')}}catch(e){d.classList.add('seen')}setTimeout(function(){if(!window.__motionReady)d.classList.add('motion-fallback')},3500)})();`

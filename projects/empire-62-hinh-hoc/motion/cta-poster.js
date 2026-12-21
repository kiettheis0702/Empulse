// The poster belongs only to the fast cut. Keep the original artwork and aspect ratio.
(() => {
  if (!window.EMotion || EMotion.id !== 'cta') return;
  const {root, one, at, ease} = EMotion;
  const poster = document.getElementById('vact-poster');
  root.appendChild(poster);
  // Reclaim vertical whitespace for the larger artwork, without shrinking the type.
  one('.tk').style.paddingBlock = '1.9rem';
  one('.tk .bio').style.marginBlock = '1.45rem';
  one('.tk .bio').style.lineHeight = '1.32';
  one('.ctx').style.top = '68.65rem';
  one('.ctx .c1').style.marginTop = '.8rem';
  one('.ctx .c2').style.marginTop = '1.25rem';
  one('.ctx .c2').style.lineHeight = '1.2';
  one('.ctx .c3').style.marginTop = '1.4rem';
  // Keep the prompt above the artwork even on its first visible frame.
  one('.ctx .c3').style.animationName = 'fade-in';
  poster.style.cssText = [
    'position:absolute', 'left:12rem', 'top:100.4rem', 'width:70rem',
    'height:auto', 'border-radius:1.45rem', 'transform-origin:50% 18%',
    'opacity:0', 'pointer-events:none'
  ].join(';');
  poster.hidden = false;
  const enter = at('Luyện đề', 1.812) - .06;
  const highlight = at('một nghìn', 4.368);
  VG.addSeek(t => {
    // The card rises into its slot and rests flat before the year and score are read.
    const p = Math.max(0, Math.min(1, (t - enter) / .66));
    const rest = (1 - p) ** 3;
    const light = ease(t, highlight - .2, highlight + .15) *
                  (1 - ease(t, highlight + .2, highlight + .72));
    poster.style.opacity = ease(t, enter, enter + .24);
    poster.style.transform = p >= 1 ? 'none' :
      'perspective(125rem) translateY(' + 3.4*rest + 'rem) ' +
      'rotateX(' + 7*rest + 'deg) rotateZ(' + -1.2*rest + 'deg) scale(' + (1 - .13*rest) + ')';
    poster.style.boxShadow = '0 1.6rem 3rem #03081270, 0 0 0 .21rem rgba(255,199,85,' +
      (.38 + .58*light) + '), 0 0 2.6rem rgba(255,181,51,' + .23*light + ')';
  });
})();

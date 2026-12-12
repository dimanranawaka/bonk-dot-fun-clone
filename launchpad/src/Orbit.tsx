export function Mark() {
  return <svg width="33" height="33" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <path d="M3 27 17 4h10L13 27zM13 36 27 13h10L23 36z" fill="#ff7447"/>
    <path d="m17 4 6 9h10l-6-9zM13 27h10l6 9H19z" fill="#ffad70"/>
  </svg>
}

// All decoration stays local. A selected token image replaces the coin face.
export function Orbit({image,symbol}:{image:string;symbol:string}) {
  return <svg className="art" viewBox="0 0 420 174" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id="sky"><stop stopColor="#9e4525"/><stop offset=".5" stopColor="#50281e"/><stop offset="1" stopColor="#211b1d"/></radialGradient>
      <linearGradient id="edge" x2=".2" y2="1">
        <stop stopColor="#903100"/><stop offset=".19" stopColor="#ff9b58"/><stop offset=".39" stopColor="#aa390c"/>
        <stop offset=".7" stopColor="#ff7023"/><stop offset="1" stopColor="#6f2704"/>
      </linearGradient>
      <linearGradient id="rim" x1=".12" x2=".84" y2="1">
        <stop stopColor="#ffeed7"/><stop offset=".24" stopColor="#ff9d52"/><stop offset=".5" stopColor="#ffcf91"/>
        <stop offset=".74" stopColor="#ff651e"/><stop offset="1" stopColor="#ffd2a9"/>
      </linearGradient>
      <linearGradient id="face" x1=".2" y1="0" x2=".84" y2="1">
        <stop stopColor="#ffcc90"/><stop offset=".4" stopColor="#ff8b41"/><stop offset="1" stopColor="#e04b14"/>
      </linearGradient>
      <clipPath id="crop"><circle r="48"/></clipPath>
      <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle r=".65" cx="1" cy="1" fill="#ffd1aa" opacity=".26"/></pattern>
    </defs>
    <rect width="420" height="174" fill="#211b1d"/>
    <ellipse cx="209" cy="90" rx="218" ry="155" fill="url(#sky)"/>
    <rect width="420" height="174" fill="url(#dots)"/>
    <g transform="translate(210 87) rotate(-17)" fill="none" stroke="#ff9963">
      {[49,65,86,111].map((r,i)=><ellipse key={r} rx={r*2.95} ry={r} strokeOpacity={.55-.095*i}/>)}
      <circle cx="-148" cy="-41" r="3" fill="#ffe4bf"/>
      <circle cx="139" cy="13" r="4" fill="#ff6934"/>
    </g>
    <g transform="translate(204 84) rotate(-21) skewY(4) scale(.91 1)">
      <ellipse cx="7" cy="6" rx="62" ry="62" fill="url(#edge)" stroke="#ea672a"/>
      {Array.from({length:39},(_,i)=>{const a=(i-12)*.078;const x=62*Math.cos(a),y=62*Math.sin(a)
        return <path key={i} d={'M'+x+' '+y+'l7 6'} stroke="#5b280a" opacity=".55"/>})}
      <circle r="62" fill="url(#rim)" stroke="#ffd8ac"/>
      <circle r="54" fill="url(#face)" stroke="#ab4517" strokeWidth="2"/>
      <circle r="52" fill="none" stroke="#ffdfb6"/>
      {image?<image x="-49" y="-49" width="98" height="98" preserveAspectRatio="xMidYMid slice" href={image} clipPath="url(#crop)"/>:
        symbol?<text y="4" dominantBaseline="middle" textAnchor="middle" fontWeight="800" fill="#fff3df" fontSize={symbol.length===1?55:39}>{symbol.slice(0,2)}</text>:
        <g transform="translate(-32 -32) scale(1.6)"><path d="M3 28 17 5h10L13 28zM13 37 27 14h10L23 37z" fill="#cf4f18"/><path d="M3 26 17 3h10L13 26zM13 35 27 12h10L23 35z" fill="#fff0cf"/></g>}
    </g>
    <path fill="none" stroke="#ffd3aa" strokeOpacity=".8" d="M34 144Q87 189 255 124T393 39"/>
    {[[83,55,5],[133,124,3],[313,95,6],[353,37,3],[70,126,2],[273,31,3]].map(([x,y,r])=>
      <path d={'M'+x+' '+(y-r*1.55)+'q0 '+(r*1.55)+' '+r+' '+(r*1.55)+'q-'+r+' 0 -'+r+' '+(r*1.55)+'q0 -'+(r*1.55)+' -'+r+' -'+(r*1.55)+'q'+r+' 0 '+r+' -'+(r*1.55)} fill="#ffe2bf" key={x}/>)}
  </svg>
}

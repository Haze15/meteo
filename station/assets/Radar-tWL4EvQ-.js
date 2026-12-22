import{c as h,u as E,r as n,j as a,C as S,E as v,L as R}from"./index-C5P2NMGt.js";import{L as z,M as N}from"./MapView-BZBcbhAR.js";/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C=h("Pause",[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1",key:"zuxfzm"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1",key:"1okwgv"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L=h("Play",[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M=h("SkipBack",[["polygon",{points:"19 20 9 12 19 4 19 20",key:"o2sva"}],["line",{x1:"5",x2:"5",y1:"19",y2:"5",key:"1ocqjk"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P=h("SkipForward",[["polygon",{points:"5 4 15 12 5 20 5 4",key:"16p6eg"}],["line",{x1:"19",x2:"19",y1:"5",y2:"19",key:"futhcm"}]]);function T(){const{settings:p}=E(),[t,f]=n.useState([]),[g,j]=n.useState(""),[s,o]=n.useState(0),[l,d]=n.useState(!p.reducedMotion),[x,w]=n.useState(""),y=n.useRef(),u=n.useRef(new Map);n.useEffect(()=>{fetch("https://api.rainviewer.com/public/weather-maps.json").then(e=>{if(!e.ok)throw new Error;return e.json()}).then(e=>{var r;const i=((r=e.radar)==null?void 0:r.past)||[];if(!i.length)throw new Error;j(e.host),f(i),o(i.length-1)}).catch(()=>w("Radar indisponible pour le moment (service RainViewer injoignable)."))},[]),n.useEffect(()=>{const e=y.current;if(!e||!t.length)return;const i=t[s];t.forEach((r,k)=>{if(Math.abs(k-s)>1&&!u.current.has(r.time))return;let c=u.current.get(r.time);c||(c=z.tileLayer(`${g}${r.path}/256/{z}/{x}/{y}/2/1_1.png`,{opacity:0,zIndex:5,maxNativeZoom:7,maxZoom:12,attribution:'Radar <a href="https://www.rainviewer.com/">RainViewer</a>'}),c.addTo(e),u.current.set(r.time,c)),c.setOpacity(r.time===i.time?.75:0)})},[s,t,g,p.place]),n.useEffect(()=>{if(!l||t.length<2)return;const e=setTimeout(()=>o(i=>(i+1)%t.length),s===t.length-1?1500:600);return()=>clearTimeout(e)},[l,s,t.length]);const m=t[s],b=m?new Date(m.time*1e3).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}):"";return a.jsxs(S,{title:"Radar de pluie",className:"span-all page-map",right:m&&a.jsxs("span",{className:"badge num",children:[b,s===t.length-1?" · dernière image":""]}),children:[x?a.jsx(v,{text:x}):!t.length&&a.jsx(R,{text:"Chargement du radar…"}),a.jsx(N,{zoom:7,onMap:e=>{y.current=e,u.current=new Map}}),t.length>1&&a.jsxs("div",{className:"player",children:[a.jsx("button",{className:"icon-btn",onClick:()=>o(e=>(e-1+t.length)%t.length),"aria-label":"Image précédente",children:a.jsx(M,{size:18})}),a.jsx("button",{className:"icon-btn",onClick:()=>d(e=>!e),"aria-label":l?"Pause":"Lecture",children:l?a.jsx(C,{size:18}):a.jsx(L,{size:18})}),a.jsx("button",{className:"icon-btn",onClick:()=>o(e=>(e+1)%t.length),"aria-label":"Image suivante",children:a.jsx(P,{size:18})}),a.jsx("input",{type:"range",min:0,max:t.length-1,value:s,onChange:e=>{d(!1),o(+e.target.value)},"aria-label":"Heure de l'image radar"})]}),a.jsxs("p",{className:"legend",children:[a.jsx("span",{className:"legend-bar"})," faible → forte pluie"]})]})}export{T as Radar};

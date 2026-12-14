/* js/scenes.js: Scenes S0–S9: house exterior & living room layers, scene builders, goScene and scene flow.
   Classic script (no modules, so file:// works), loaded in order by index.html; it shares globals with the other js/ files. */
// ============================================================================
// === HOUSE EXTERIOR (AFTERNOON) & LIVING ROOM + AMBIENT LAYERS ===
// ============================================================================
function renderHouseAfternoonSvg(homeCity){
  const signTxt=`${homeCity.name.toUpperCase()}, ${homeCity.state.toUpperCase()}`;
  return `<rect width="1280" height="720" fill="url(#g-sky-aft)"/>
    <circle cx="1065" cy="118" r="48" fill="#fde047" opacity=".95"/>
    <circle cx="1065" cy="118" r="68" fill="#fef08a" opacity=".28"/>
    <g fill="#fff" opacity=".88">
      <ellipse cx="220" cy="120" rx="68" ry="26"/><ellipse cx="265" cy="112" rx="48" ry="22"/>
      <ellipse cx="660" cy="96" rx="76" ry="24"/><ellipse cx="715" cy="102" rx="46" ry="18"/>
    </g>
    <path d="M0,480 Q300,415 640,468 T1280,452 L1280,720 L0,720 Z" fill="#4ade80"/>
    <rect y="520" width="1280" height="200" fill="#22c55e"/>
    <path d="M560,720 L610,555 L670,555 L740,720 Z" fill="#e7d3b1"/>
    <g transform="translate(215,440)"><rect x="-14" y="25" width="28" height="90" fill="#7c4a26"/><circle cx="0" cy="-10" r="68" fill="#15803d"/><circle cx="-36" cy="18" r="46" fill="#16a34a"/><circle cx="38" cy="20" r="44" fill="#22c55e"/></g>
    <g transform="translate(1070,450)"><rect x="-12" y="20" width="24" height="85" fill="#7c4a26"/><circle cx="0" cy="-8" r="62" fill="#15803d"/><circle cx="-34" cy="22" r="42" fill="#16a34a"/></g>
    <g transform="translate(640,420)">
      <rect x="-260" y="-95" width="520" height="235" rx="8" fill="#fff7ed" stroke="#9a3412" stroke-width="5"/>
      <polygon points="-296,-90 0,-230 296,-90" fill="#c2410c" stroke="#7c2d12" stroke-width="6"/>
      <polygon points="-262,-95 0,-212 262,-95" fill="#ea580c"/>
      <rect x="-276" y="128" width="552" height="22" rx="4" fill="#b45309"/>
      <rect x="-240" y="-12" width="16" height="142" fill="#fed7aa" stroke="#9a3412" stroke-width="2"/>
      <rect x="224" y="-12" width="16" height="142" fill="#fed7aa" stroke="#9a3412" stroke-width="2"/>
      <rect x="-42" y="18" width="84" height="114" rx="6" fill="#7c2d12"/>
      <path d="M-42,18 Q0,-6 42,18" fill="#9a3412"/><circle cx="24" cy="78" r="5" fill="#fbbf24"/>
      <rect x="-195" y="-26" width="114" height="96" rx="8" fill="url(#g-win-glow)" stroke="#7c2d12" stroke-width="6"/>
      <line x1="-138" y1="-26" x2="-138" y2="70" stroke="#7c2d12" stroke-width="4"/><line x1="-195" y1="22" x2="-81" y2="22" stroke="#7c2d12" stroke-width="4"/>
      <rect x="81" y="-26" width="114" height="96" rx="8" fill="url(#g-win-glow)" stroke="#7c2d12" stroke-width="6"/>
      <line x1="138" y1="-26" x2="138" y2="70" stroke="#7c2d12" stroke-width="4"/><line x1="81" y1="22" x2="195" y2="22" stroke="#7c2d12" stroke-width="4"/>
      <path d="M-44,18 Q-22,32 0,18 Q22,32 44,18" fill="none" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/>
      <rect x="132" y="102" width="32" height="28" rx="4" fill="#c2410c"/><circle cx="148" cy="95" r="14" fill="#16a34a"/>
      <rect x="-152" y="-154" width="304" height="32" rx="9" fill="rgba(20,32,43,.88)" stroke="#fbbf24" stroke-width="2.5"/>
      <text x="0" y="-133" text-anchor="middle" font-size="14.5" font-weight="800" fill="#fef08a">🏠 ${esc(signTxt)}</text>
    </g>`;
}

function renderDinnerTableSvg(){
  return `<g transform="translate(610,516)">
      <rect x="-250" y="0" width="500" height="22" rx="8" fill="#7c2d12" stroke="#451a03" stroke-width="3"/>
      <rect x="-215" y="22" width="18" height="115" fill="#451a03"/><rect x="197" y="22" width="18" height="115" fill="#451a03"/>
      <ellipse cx="-160" cy="-4" rx="34" ry="8" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>
      <ellipse cx="-60" cy="-4" rx="32" ry="7.5" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>
      <ellipse cx="55" cy="-4" rx="32" ry="7.5" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>
      <ellipse cx="155" cy="-4" rx="34" ry="8" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>
      <ellipse cx="0" cy="-10" rx="26" ry="12" fill="#ea580c" stroke="#7c2d12" stroke-width="2"/>
      <ellipse cx="0" cy="-14" rx="20" ry="6" fill="#f59e0b"/>
      <g transform="translate(108,-18)">
        <rect x="-11" y="0" width="22" height="18" rx="4" fill="#fff" stroke="#9a3412" stroke-width="2"/>
        <path d="M11,4 Q18,4 18,10 Q18,15 11,15" fill="none" stroke="#9a3412" stroke-width="2"/>
        <ellipse cx="0" cy="1" rx="10" ry="3" fill="#b45309"/>
        <path id="amb-steam0" d="M-4,-4 Q-8,-14 -2,-24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
        <path id="amb-steam1" d="M4,-2 Q9,-12 3,-22" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
      </g>
    </g>`;
}

function renderHouseRoomSvg(opts={}){
  const showSofa=opts.sofa!==false;
  const petSleep=!!opts.petSleep;
  const showHung=(opts.uniformHung!=null?opts.uniformHung:STORY.uniformHung);
  const showSuitcases=!!opts.travelBags;
  return `
    <!-- Base Wall & Floor -->
    <rect width="1280" height="510" fill="url(#g-room-wall)"/>
    <rect y="510" width="1280" height="210" fill="#e6cfa9"/>
    <rect y="504" width="1280" height="10" fill="#c7a272"/>

    <!-- Ceiling Fan (Automatic Ambient) -->
    <g transform="translate(640,18)" pointer-events="none">
      <rect x="-4" y="0" width="8" height="28" fill="#64748b"/>
      <g id="amb-fan" style="transform-origin:0px 30px">
        <ellipse cx="-66" cy="30" rx="64" ry="8" fill="#92400e" stroke="#451a03" stroke-width="2"/>
        <ellipse cx="66" cy="30" rx="64" ry="8" fill="#92400e" stroke="#451a03" stroke-width="2"/>
        <ellipse cx="0" cy="30" rx="18" ry="10" fill="#d97706" stroke="#78350f" stroke-width="2"/>
      </g>
    </g>

    <!-- Bedroom Door (Right-center wall for S3/S5 off-screen outfit swaps) -->
    <rect x="698" y="236" width="94" height="274" rx="5" fill="#3b1806" stroke="#2c1104" stroke-width="4"/>
    <g id="bed-door" style="transform-origin:792px 370px">
      <rect x="703" y="241" width="84" height="264" rx="3" fill="#a16207"/>
      <rect x="714" y="258" width="62" height="92" rx="3" fill="#854d0e"/>
      <rect x="714" y="366" width="62" height="106" rx="3" fill="#854d0e"/>
      <circle cx="715" cy="368" r="5" fill="#fbbf24"/>
      <rect x="720" y="247" width="50" height="13" rx="4" fill="#fef3c7" stroke="#78350f" stroke-width="1"/>
      <text x="745" y="257" text-anchor="middle" font-size="9" font-weight="800" fill="#78350f">ROOM</text>
    </g>

    <!-- Coat / Uniform Hook Rack (shows hanging school shirts & ties after kids change in S3) -->
    <g transform="translate(274,254)" pointer-events="none">
      <rect x="0" y="0" width="76" height="14" rx="4" fill="#7c4a26" stroke="#451a03" stroke-width="2"/>
      <circle cx="18" cy="7" r="3" fill="#fbbf24"/><circle cx="58" cy="7" r="3" fill="#fbbf24"/>
      <g id="hung-uniforms" opacity="${showHung?1:0}">
        <!-- Shirt 1 + Red Tie -->
        <rect x="6" y="10" width="24" height="28" rx="4" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <polygon points="18,12 21,21 18,28 15,21" fill="#dc2626"/>
        <!-- Shirt 2 + Red Tie -->
        <rect x="46" y="10" width="24" height="28" rx="4" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <polygon points="58,12 61,21 58,28 55,21" fill="#dc2626"/>
      </g>
    </g>

    <!-- Window with Dynamic Sky, Sun, Moon, Stars, Afternoon Bird & Night Fireflies -->
    <g pointer-events="none">
      <rect x="820" y="95" width="230" height="190" rx="8" fill="url(#g-sky-aft)"/>
      <rect id="amb-sky-sun" x="820" y="95" width="230" height="190" rx="8" fill="url(#g-sky-sun)" opacity="0"/>
      <rect id="amb-sky-night" x="820" y="95" width="230" height="190" rx="8" fill="url(#g-sky-night)" opacity="0"/>
      <g clip-path="url(#clip-win)">
        <g id="amb-sun"><circle cx="0" cy="0" r="22" fill="#fde047"/><circle cx="0" cy="0" r="32" fill="#fef08a" opacity=".32"/></g>
        <g id="amb-moon-grp" opacity="0">
          <circle cx="880" cy="142" r="21" fill="#fef08a"/><circle cx="889" cy="136" r="18" fill="#0d1633"/>
          <circle cx="965" cy="126" r="2.6" fill="#fff" class="star-tw"/><circle cx="1012" cy="152" r="2.2" fill="#fff" class="star-tw"/>
          <circle cx="932" cy="166" r="2" fill="#fff" class="star-tw"/><circle cx="1026" cy="118" r="2.8" fill="#fff" class="star-tw"/>
        </g>
        <g id="amb-ff0" opacity="0"><circle cx="870" cy="242" r="4" fill="#fde047"/><circle cx="870" cy="242" r="9" fill="#fde047" opacity=".3"/></g>
        <g id="amb-ff1" opacity="0"><circle cx="955" cy="226" r="3.5" fill="#bef264"/><circle cx="955" cy="226" r="8" fill="#bef264" opacity=".3"/></g>
        <g id="amb-ff2" opacity="0"><circle cx="1010" cy="248" r="3.8" fill="#fde047"/><circle cx="1010" cy="248" r="8" fill="#fde047" opacity=".3"/></g>
        <!-- Afternoon Bird perched at window -->
        <g id="amb-bird">
          <g transform="translate(868,266)">
            <ellipse cx="0" cy="0" rx="11" ry="7.5" fill="#0284c7"/><circle cx="9" cy="-6" r="6" fill="#0369a1"/>
            <polygon points="15,-7 21,-5 15,-3" fill="#f59e0b"/><circle cx="11" cy="-7" r="1.4" fill="#fff"/>
            <path d="M-10,0 L-19,-5 L-16,3 Z" fill="#0369a1"/>
          </g>
        </g>
      </g>
      <rect x="820" y="95" width="230" height="190" rx="8" fill="none" stroke="#8d5524" stroke-width="10"/>
      <line x1="935" y1="95" x2="935" y2="285" stroke="#8d5524" stroke-width="6"/>
      <line x1="820" y1="190" x2="1050" y2="190" stroke="#8d5524" stroke-width="6"/>
      <rect x="812" y="282" width="246" height="12" rx="4" fill="#7c4a26"/>
      <!-- Swaying Curtains -->
      <g transform="translate(808,90)"><path id="amb-curt-l" d="M0,0 Q32,95 4,205 L-10,205 L-10,0 Z" fill="#0f766e" style="transform-origin:0px 0px"/></g>
      <g transform="translate(1062,90)"><path id="amb-curt-r" d="M0,0 Q-32,95 -4,205 L10,205 L10,0 Z" fill="#0f766e" style="transform-origin:0px 0px"/></g>
    </g>

    <!-- Wall Clock Synced to Time-of-Day -->
    <g transform="translate(632,148)" pointer-events="none">
      <circle r="38" fill="#fffbeb" stroke="#7c2d12" stroke-width="6"/>
      <circle r="31" fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="2 14.2"/>
      <g id="amb-clk-h"><line x1="0" y1="4" x2="0" y2="-19" stroke="#1e293b" stroke-width="4.2" stroke-linecap="round"/></g>
      <g id="amb-clk-m"><line x1="0" y1="5" x2="0" y2="-27" stroke="#dc2626" stroke-width="2.6" stroke-linecap="round"/></g>
      <circle r="4" fill="#7c2d12"/>
    </g>

    <!-- Wall TV with Subtle Flicker -->
    <g transform="translate(365,112)" pointer-events="none">
      <rect x="0" y="0" width="215" height="128" rx="10" fill="#1e293b" stroke="#0f172a" stroke-width="5"/>
      <rect x="10" y="10" width="195" height="108" rx="4" fill="#0f172a"/>
      <rect x="10" y="10" width="195" height="108" rx="4" fill="#38bdf8" id="amb-tv-glow" opacity=".35"/>
      <path d="M26,95 L72,48 L112,86 L150,42 L192,95 Z" fill="#0ea5e9" opacity=".4"/>
      <circle cx="170" cy="34" r="10" fill="#fde047" opacity=".55"/>
    </g>

    <!-- Front Door -->
    <rect x="72" y="195" width="142" height="315" rx="6" fill="#451a03" stroke="#2c1104" stroke-width="6"/>
    <g id="room-door" style="transform-origin:72px 350px">
      <rect x="78" y="201" width="130" height="303" rx="4" fill="#b45309"/>
      <rect x="95" y="222" width="96" height="110" rx="4" fill="#92400e"/>
      <rect x="95" y="352" width="96" height="122" rx="4" fill="#92400e"/>
      <circle cx="192" cy="355" r="7" fill="#fbbf24"/>
    </g>
    ${showSuitcases?`<g id="s9-bags" transform="translate(260,468)" pointer-events="none">
      <rect x="-28" y="-10" width="38" height="48" rx="6" fill="#2563eb" stroke="#1e293b" stroke-width="2.5"/>
      <path d="M-16,-10 V-20 H-2 V-10" fill="none" stroke="#1e293b" stroke-width="3"/>
      <rect x="16" y="4" width="32" height="34" rx="6" fill="#ea580c" stroke="#1e293b" stroke-width="2.5"/>
      <path d="M26,4 V-4 H38 V4" fill="none" stroke="#1e293b" stroke-width="2.5"/>
    </g>`:''}

    <!-- Aquarium on Wooden Console (3 Fish + Bubbles + Plant + Night Glow) -->
    <g pointer-events="none">
      <rect x="1080" y="416" width="166" height="96" rx="6" fill="#7c4a26" stroke="#451a03" stroke-width="3"/>
      <line x1="1163" y1="418" x2="1163" y2="510" stroke="#451a03" stroke-width="2"/>
      <circle cx="1152" cy="462" r="4" fill="#fbbf24"/><circle cx="1174" cy="462" r="4" fill="#fbbf24"/>
      <circle id="amb-aq-glow" cx="1163" cy="365" r="118" fill="url(#g-aq-glow)" opacity=".15"/>
      <rect x="1086" y="316" width="154" height="98" rx="7" fill="url(#g-aq-water)" stroke="#1e293b" stroke-width="4"/>
      <g clip-path="url(#clip-aq)">
        <rect x="1088" y="396" width="150" height="18" fill="#d97706" opacity=".8"/>
        <g transform="translate(1118,404)"><path id="amb-plant" d="M0,0 Q-10,-24 -2,-46 Q8,-26 0,0 M12,0 Q20,-22 10,-40 Q2,-20 12,0" fill="#16a34a" style="transform-origin:0px 0px"/></g>
        <g transform="translate(1212,404)"><path d="M0,0 Q-8,-22 2,-38 Q10,-20 0,0" fill="#22c55e"/></g>
        <g id="amb-bub0"><circle cx="1122" cy="396" r="3" fill="#fff"/><circle cx="1128" cy="384" r="2" fill="#fff"/></g>
        <g id="amb-bub1"><circle cx="1202" cy="398" r="2.8" fill="#fff"/><circle cx="1196" cy="386" r="2" fill="#fff"/></g>
        <g id="amb-f0"><ellipse cx="0" cy="0" rx="10" ry="5.5" fill="#f97316"/><polygon points="-8,0 -16,-5 -16,5" fill="#ea580c"/><circle cx="5" cy="-1.5" r="1.5" fill="#0f172a"/></g>
        <g id="amb-f1"><ellipse cx="0" cy="0" rx="9" ry="5" fill="#facc15"/><polygon points="-7,0 -14,-4.5 -14,4.5" fill="#eab308"/><circle cx="4.5" cy="-1.2" r="1.4" fill="#0f172a"/></g>
        <g id="amb-f2"><ellipse cx="0" cy="0" rx="8" ry="4.5" fill="#ec4899"/><polygon points="-6,0 -13,-4 -13,4" fill="#db2777"/><circle cx="4" cy="-1" r="1.3" fill="#0f172a"/></g>
      </g>
    </g>

    <!-- Rug -->
    <ellipse cx="620" cy="605" rx="340" ry="62" fill="#fcd34d" opacity=".48"/>

    <!-- Sofa -->
    ${showSofa?`<g transform="translate(520,395)">
      <rect x="-150" y="-12" width="300" height="84" rx="22" fill="#c85a32"/>
      <rect x="-165" y="24" width="330" height="62" rx="18" fill="#dc6b3f"/>
      <rect x="-174" y="10" width="38" height="74" rx="14" fill="#b44a24"/>
      <rect x="136" y="10" width="38" height="74" rx="14" fill="#b44a24"/>
      <rect x="-140" y="84" width="16" height="22" rx="4" fill="#451a03"/><rect x="124" y="84" width="16" height="22" rx="4" fill="#451a03"/>
    </g>`:''}

    <!-- Floor Lamp (Left) & Side Lamp (Right) -->
    <g pointer-events="none">
      <rect x="236" y="340" width="10" height="172" fill="#7c2d12"/>
      <ellipse cx="241" cy="512" rx="24" ry="7" fill="#7c2d12"/>
      <polygon points="204,348 278,348 262,296 220,296" fill="#fbbf24" stroke="#92400e" stroke-width="3"/>
      <circle id="amb-lamp1" cx="241" cy="356" r="175" fill="url(#g-lamp)" opacity="0"/>

      <rect x="984" y="422" width="66" height="88" rx="6" fill="#9a5b32" stroke="#451a03" stroke-width="2.5"/>
      <rect x="1012" y="388" width="10" height="34" fill="#78350f"/>
      <polygon points="992,390 1042,390 1032,354 1002,354" fill="#fde047" stroke="#92400e" stroke-width="2.5"/>
      <circle id="amb-lamp2" cx="1017" cy="382" r="145" fill="url(#g-lamp)" opacity="0"/>
    </g>

    <!-- Ambient Cat & Buzzing Fly (Automatic, Not Tappable) -->
    <g pointer-events="none">
      <g id="amb-cat">
        <g id="amb-cat-body">
          <path d="M-18,0 Q-30,-16 -22,-26" fill="none" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/>
          <ellipse cx="0" cy="0" rx="20" ry="12" fill="#f59e0b" stroke="#92400e" stroke-width="1.8"/>
          <circle cx="17" cy="-9" r="11" fill="#f59e0b" stroke="#92400e" stroke-width="1.8"/>
          <polygon points="10,-16 14,-26 19,-18" fill="#f59e0b" stroke="#92400e" stroke-width="1.5"/>
          <polygon points="19,-18 24,-26 26,-15" fill="#f59e0b" stroke="#92400e" stroke-width="1.5"/>
          <circle cx="15" cy="-10" r="1.8" fill="#1e293b" opacity="${petSleep?0:1}"/><circle cx="22" cy="-10" r="1.8" fill="#1e293b" opacity="${petSleep?0:1}"/>
          ${petSleep?'<path d="M13,-10 Q15.5,-8 18,-10 M20,-10 Q22.5,-8 25,-10" fill="none" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round"/>':''}
          <polygon points="18,-7 20,-7 19,-5" fill="#f43f5e"/>
          <ellipse cx="-10" cy="10" rx="5" ry="3.5" fill="#fef3c7"/><ellipse cx="10" cy="10" rx="5" ry="3.5" fill="#fef3c7"/>
        </g>
      </g>
      <g id="amb-fly" opacity="0">
        <ellipse cx="-3" cy="-4" rx="5" ry="2.5" fill="#e0f2fe" opacity=".85" transform="rotate(-24 -3 -4)"/>
        <ellipse cx="3" cy="-4" rx="5" ry="2.5" fill="#e0f2fe" opacity=".85" transform="rotate(24 3 -4)"/>
        <circle cx="0" cy="0" r="3.4" fill="#1e293b"/>
      </g>
    </g>

    <!-- Ambient Dog (Automatic, Tail Wag + Ear Scratch + Scene Behaviors) -->
    <g id="amb-dog" pointer-events="none">
      <g id="amb-dog-tail" style="transform-origin:-22px -2px">
        <path d="M-22,-2 Q-38,-20 -30,-30" fill="none" stroke="#92400e" stroke-width="6" stroke-linecap="round"/>
      </g>
      <ellipse cx="0" cy="0" rx="26" ry="15" fill="#d97706" stroke="#78350f" stroke-width="2"/>
      <rect x="-18" y="8" width="8" height="18" rx="4" fill="#b45309"/>
      <rect x="10" y="8" width="8" height="18" rx="4" fill="#b45309"/>
      <circle cx="23" cy="-12" r="14" fill="#d97706" stroke="#78350f" stroke-width="2"/>
      <ellipse cx="33" cy="-9" rx="7" ry="5" fill="#fef3c7"/>
      <circle cx="38" cy="-11" r="2.8" fill="#1e293b"/>
      <circle cx="25" cy="-15" r="2.2" fill="#1e293b" opacity="${petSleep?0:1}"/>
      ${petSleep?'<path d="M22,-15 Q25,-12.5 28,-15" fill="none" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round"/>':''}
      <g id="amb-dog-ear" style="transform-origin:15px -16px">
        <ellipse cx="14" cy="-9" rx="5.5" ry="11" fill="#78350f" transform="rotate(14 14 -9)"/>
      </g>
      <rect x="11" y="-1" width="16" height="5" rx="2" fill="#dc2626"/>
      <g id="amb-dog-bark" opacity="0" transform="translate(26,-54)">
        <g id="amb-dog-bark-inner">
          <rect x="-34" y="-12" width="68" height="26" rx="11" fill="#fff" stroke="#14202b" stroke-width="2.2"/>
          <text x="0" y="6" text-anchor="middle" font-size="13" font-weight="800" fill="#b45309">Woof!</text>
        </g>
      </g>
    </g>

    <!-- Dynamic Time-of-Day Room Lighting Tints (Compositor Opacity Only) -->
    <rect id="amb-tint-sun" width="1280" height="720" fill="#f97316" opacity="0" pointer-events="none"/>
    <rect id="amb-tint-night" width="1280" height="720" fill="#0f172a" opacity="0" pointer-events="none"/>
  `;
}

// Scene numbers:
// 0=StartCard, 1=House(Afternoon), 2=Kids+Mom+Choice1, 3=TimePasses(Sunset 4:00->8:30),
// 4=DadComesHome+Choice2, 5=DinnerTable+Choice3, 6=AfterDinnerLaptopZoom,
// 65=IntercityOut, 7=Planner+Compare, 72=BudgetDiary, 8=Trip, 85=IntercityReturn, 9=BackHomeNight
function goScene(n){
  clearSceneRunners();
  clearSpeech();
  voiceStop();                  // a scene change cancels any line still being spoken
  stopIntercityAnim();
  if(typeof xpPause==='function')xpPause();
  APP.scene=n;
  $('#analogy-card').classList.remove('show');
  $('#start-overlay').classList.remove('show');$('#start-overlay').setAttribute('aria-hidden','true');
  // a start-card field keeps focus after Enter: it would swallow Space/Esc (story skip keys) in every later scene
  if(n!==0&&document.activeElement&&$('#start-overlay').contains(document.activeElement))document.activeElement.blur();
  $('#globe-loader').classList.remove('show');$('#globe-loader').setAttribute('aria-hidden','true');
  $('#mem-overlay').classList.remove('show');$('#mem-overlay').setAttribute('aria-hidden','true');

  const isPlanner=(n===7||n===8);
  const isIntercity=(n===65||n===85);
  const isDiary=(n===72);
  const isExplain=(n===75);
  const isStory=(!isPlanner&&!isIntercity&&!isDiary&&!isExplain);

  document.body.classList.toggle('in-planner',isPlanner);
  $('#story-view').classList.toggle('hidden',!isStory);
  $('#planner-view').classList.toggle('show',isPlanner);
  $('#planner-view').setAttribute('aria-hidden',String(!isPlanner));
  $('#intercity-view').classList.toggle('show',isIntercity);
  $('#intercity-view').setAttribute('aria-hidden',String(!isIntercity));
  $('#diary-view').classList.toggle('show',isDiary);
  $('#diary-view').setAttribute('aria-hidden',String(!isDiary));
  document.body.classList.toggle('in-explain',isExplain);
  $('#explain-view').classList.toggle('show',isExplain);
  $('#explain-view').setAttribute('aria-hidden',String(!isExplain));

  const inStorySeq=[1,2,3,4,5,6,70].includes(n);
  $('#btn-skip-scene').hidden=!inStorySeq;
  $('#btn-skip-all').hidden=!inStorySeq||n===70;

  const badgeTxt={
    0:'S0 · Start Your Story',
    1:`S1 · ${APP.homeCity.name}, ${APP.homeCity.state} (Afternoon)`,
    2:'S2 · Vacation Begins!',
    3:'S3 · Evening Passes (4:00 → 8:30 PM)',
    4:'S4 · Papa Comes Home!',
    5:'S5 · Dinner Table Discussion',
    6:'S6 · Planning Together',
    65:`Intercity · ${APP.homeCity.name} → ${APP.place.name}`,
    7:`S7 · Planner — ${APP.place.name}`,
    70:'S7 · Which way should we go?',
    72:'S7 · Mom’s Budget Diary',
    75:'S7 · Three ways to plan the route',
    8:`S8 · On the Road — ${APP.place.name}`,
    85:`Heading Home · ${APP.place.name} → ${APP.homeCity.name}`,
    9:`S9 · Back Home Late Night — ${APP.homeCity.name}`
  }[n]||'';
  $('#scene-badge').textContent=badgeTxt;

  const cam=$('#cam');
  cam.style.transform='';
  if(window.gsap)gsap.set(cam,{clearProps:'all'});

  if(n===0)scene0(cam);
  else if(n===1)scene1(cam);
  else if(n===2)scene2(cam);
  else if(n===3)scene3(cam);
  else if(n===4)scene4(cam);
  else if(n===5)scene5(cam);
  else if(n===6)scene6(cam);
  else if(n===65)showIntercityLeg(false);
  else if(n===7)openPlanner();
  else if(n===70)scene70(cam);
  else if(n===72)openDiary();
  else if(n===75)xpEnter();
  else if(n===85)showIntercityLeg(true);
  else if(n===9)scene9(cam);
}

/* S0: Start Card with Home City (India) + Destination */
function scene0(cam){
  resetStoryChoices();
  cam.innerHTML=renderHouseAfternoonSvg(APP.homeCity);
  $('#start-err').textContent='';
  $('#start-home').value=APP.homeCity.name;
  $('#start-dest').value=APP.place.name;
  renderHomeChips('');
  renderDestChips();
  $('#start-overlay').classList.add('show');$('#start-overlay').setAttribute('aria-hidden','false');
  afterMs(60,()=>$('#start-home').focus());
}

function renderHomeChips(filter){
  const f=(filter||'').trim().toLowerCase();
  const list=f
    ?INDIA_CITIES.filter(c=>c.name.toLowerCase().includes(f)||c.state.toLowerCase().includes(f)).slice(0,10)
    :HOME_SUGGESTIONS.map(n=>INDIA_CITIES.find(c=>c.name===n)).filter(Boolean);
  $('#home-chips').innerHTML=list.map(c=>`<button type="button" class="chip-btn${c.name.toLowerCase()===$('#start-home').value.trim().toLowerCase()?' picked':''}" data-hcity="${c.name}">${c.name}</button>`).join('');
}
function renderDestChips(){
  const cur=$('#start-dest').value.trim().toLowerCase();
  $('#dest-chips').innerHTML=CHIP_KEYS.map(k=>`<button type="button" class="chip-btn${PLACES[k].name.toLowerCase()===cur?' picked':''}" data-dplace="${PLACES[k].name}">${PLACES[k].name}</button>`).join('');
}

async function submitStartForm(skipToPlanner=false,defaultsReady=false){
  unlockAudio();
  const hVal=$('#start-home').value.trim(),dVal=$('#start-dest').value.trim();
  if(!hVal||!dVal){$('#start-err').textContent='Please enter both your home city in India and your destination!';return}
  $('#start-err').textContent='';
  const needsRemote=!INDIA_CITIES.some(c=>c.name.toLowerCase()===hVal.toLowerCase())||!CHIP_KEYS.some(k=>k===dVal.toLowerCase()||PLACES[k].name.toLowerCase()===dVal.toLowerCase());
  if(needsRemote){
    $('#start-overlay').classList.remove('show');
    $('#globe-title').textContent=`Mapping ${hVal} → ${dVal}…`;
    $('#globe-sub').textContent='Aarav & Diya are finding real coordinates and tourist attractions!';
    $('#globe-loader').classList.add('show');$('#globe-loader').setAttribute('aria-hidden','false');
  }
  try{
    const homeObj=await lookupHomeCity(hVal);
    const destObj=await lookupDestination(dVal);
    $('#globe-loader').classList.remove('show');$('#globe-loader').setAttribute('aria-hidden','true');
    $('#start-overlay').classList.remove('show');$('#start-overlay').setAttribute('aria-hidden','true');
    APP.homeCity=homeObj;
    APP.icOverride=null;
    resetStoryChoices();
    setActivePlace(destObj);
    if(skipToPlanner){if(!defaultsReady)fillDefaultChoices();goScene(7)}
    else goScene(1);
  }catch(err){
    $('#globe-loader').classList.remove('show');$('#globe-loader').setAttribute('aria-hidden','true');
    $('#start-overlay').classList.add('show');$('#start-overlay').setAttribute('aria-hidden','false');
    $('#start-err').textContent=err.message||'Could not find one of those places. Please try a suggestion chip!';
  }
}

/* S1: House Exterior, Afternoon — "<HOME>, <STATE>" sign -> smooth zoom into window (~3s) */
function scene1(cam){
  setOutfit('boy','uniform');setOutfit('girl','uniform');setOutfit('dad','office');setOutfit('mom','home');
  STORY.uniformHung=false;
  setMusicTheme('home_afternoon');
  cam.innerHTML=renderHouseAfternoonSvg(APP.homeCity);
  tone(330,.4,'sine',.05,0,440);
  if(!RM&&window.gsap){
    APP.tweens.push(gsap.to(cam,{duration:2.8,scale:3.6,x:480,y:20,ease:'power2.inOut',onComplete:()=>goScene(2)}));
  }else{
    afterMs(RM?1100:2600,()=>goScene(2));
  }
}

/* S2: Living Room, Afternoon (4:00 PM) — kids in school uniform run in + dog trails -> Choice 1 */
function scene2(cam){
  const dn=APP.place.name;
  setOutfit('boy','uniform');setOutfit('girl','uniform');setOutfit('dad','office');setOutfit('mom','home');
  STORY.uniformHung=false;
  setMusicTheme('home_afternoon');
  cam.innerHTML=`
    ${renderHouseRoomSvg({sofa:true,uniformHung:false})}
    ${charSvg('mom',{id:'ch-mom',x:880,y:470,scale:1.55,outfit:'home'})}
    <g id="bag-drop-1" opacity="0">${schoolBagSvg(265,522,'var(--bag-boy)',-14)}</g>
    <g id="bag-drop-2" opacity="0">${schoolBagSvg(318,530,'var(--bag-girl)',18)}</g>
    <g id="k-boy" transform="translate(115,495)">${charSvg('boy',{scale:1.25,pose:'pose-run',outfit:'uniform'})}</g>
    <g id="k-girl" transform="translate(60,510)">${charSvg('girl',{scale:1.22,pose:'pose-run',outfit:'uniform'})}</g>`;
  startAmbient({timeOfDay:0,catMode:'active',dogMode:'follow',dogX:145,dogY:548});

  const triggerChoice1=()=>{
    showChoice(1,{
      prompt:`What does Mummy say about going to ${dn}?`,
      a:{title:'“Yes! Let’s go!”',sub:'Kids dance with the dog · Diary note: “Promised the kids ♥”',svg:CH_ART.c1a},
      b:{title:'“Wait till Papa comes home.”',sub:'Kids sulk briefly, do homework & watch the clock for Papa',svg:CH_ART.c1b}
    },opt=>{
      if(opt==='A'){
        showSpeech('Mummy','spk-mom',`Yes! Let’s go to ${dn}! I promise!`,1.1);
      }else{
        showSpeech('Mummy','spk-mom',`Let’s wait till Papa comes home tonight and ask him together.`,1.02);
      }
      afterMs(1700,()=>goScene(3));
    });
  };

  if(!RM&&window.gsap){
    gsap.to('#room-door',{duration:.45,scaleX:.25,ease:'power2.out'});
    const tl=gsap.timeline();APP.tweens.push(tl);
    tl.call(()=>{AMBIENT.dogTargetX=550;AMBIENT.dogTargetY=552},null,.15)
      .to('#k-boy',{duration:1.0,x:320,ease:'power1.out'},.12)
      .to('#k-girl',{duration:1.1,x:275,ease:'power1.out'},.18)
      .call(()=>{
        $('#bag-drop-1').setAttribute('opacity','1');$('#bag-drop-2').setAttribute('opacity','1');
        $('#k-boy').innerHTML=charSvg('boy',{scale:1.25,pose:'pose-run',bag:false});
        $('#k-girl').innerHTML=charSvg('girl',{scale:1.22,pose:'pose-run',bag:false});
        noise(.08,240,.08);
      })
      .to('#k-boy',{duration:.9,x:725,y:495,ease:'power2.out'})
      .to('#k-girl',{duration:.95,x:640,y:505,ease:'power2.out'},'-=0.8')
      .call(()=>{
        $('#k-boy').innerHTML=charSvg('boy',{scale:1.25,pose:'pose-jump',bag:false});
        $('#k-girl').innerHTML=charSvg('girl',{scale:1.22,pose:'pose-jump',bag:false});
        $('#ch-mom').querySelector('.ch-root').classList.add('pose-wave');
        ka();
        showSpeech('Aarav','spk-boy',`Mummy! Our vacation has started! Let’s go to ${dn}!`,1.28);
      })
      .call(()=>showSpeech('Diya','spk-girl',`${dn}! ${dn}! Let’s go to ${dn}!`,1.35),null,'+=2.0')
      .call(triggerChoice1,null,'+=1.9');
  }else{
    $('#bag-drop-1').setAttribute('opacity','1');$('#bag-drop-2').setAttribute('opacity','1');
    $('#k-boy').setAttribute('transform','translate(725,495)');$('#k-boy').innerHTML=charSvg('boy',{scale:1.25,bag:false});
    $('#k-girl').setAttribute('transform','translate(640,505)');$('#k-girl').innerHTML=charSvg('girl',{scale:1.22,bag:false});
    showSpeech('Aarav & Diya','spk-boy',`Mummy! Our vacation has started! Let’s go to ${dn}!`,1.25);
    afterMs(1700,triggerChoice1);
  }
}

/* S3: Time Passes Montage (~6.5s) — early outfit swap uniform -> home clothes + wall hooks, then 4:00 -> 8:30 sunset */
function scene3(cam){
  const isYes=(STORY.c1!=='B');
  setOutfit('boy','uniform');setOutfit('girl','uniform');setOutfit('mom','home');
  STORY.uniformHung=false;
  setMusicTheme('time_passes');
  let kidsAfterSvg='';
  if(isYes){
    kidsAfterSvg=`
      <g id="s3-kids-a" opacity="0">
        ${charSvg('boy',{x:460,y:490,scale:1.2,pose:'pose-jump',outfit:'home',bag:false})}
        ${charSvg('girl',{x:600,y:496,scale:1.18,pose:'pose-jump',outfit:'home',bag:false})}
        <text x="530" y="346" text-anchor="middle" font-size="28" fill="#f59e0b">🎵 ✨ 🎶</text>
      </g>`;
  }else{
    kidsAfterSvg=`
      <g id="s3-kids-b" opacity="0">
        <g id="s3-sulk">
          ${charSvg('boy',{x:430,y:485,scale:1.18,outfit:'home',bag:false,sulk:true})}
          ${charSvg('girl',{x:590,y:490,scale:1.15,outfit:'home',bag:false,sulk:true})}
        </g>
        <g id="s3-hw" opacity="0">
          ${charSvg('boy',{x:445,y:450,scale:1.14,pose:'pose-sit',outfit:'home',bag:false})}
          ${charSvg('girl',{x:605,y:452,scale:1.12,pose:'pose-sit',outfit:'home',bag:false})}
          <rect x="375" y="510" width="300" height="18" rx="6" fill="#7c2d12" stroke="#451a03" stroke-width="2.5"/>
          <rect x="405" y="528" width="14" height="68" fill="#451a03"/><rect x="630" y="528" width="14" height="68" fill="#451a03"/>
          <rect x="422" y="498" width="44" height="14" rx="2" fill="#fff" stroke="#3b82f6" stroke-width="2"/>
          <rect x="572" y="498" width="44" height="14" rx="2" fill="#fff" stroke="#ec4899" stroke-width="2"/>
          <path d="M535,405 Q615,280 650,192" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6 6" opacity=".8"/>
        </g>
      </g>`;
  }
  cam.innerHTML=`
    ${renderHouseRoomSvg({sofa:true,uniformHung:false})}
    ${charSvg('mom',{id:'s3-mom',x:865,y:462,scale:1.45,flip:true,outfit:'home',pose:'pose-point'})}
    <g id="s3-change-walk">
      <g id="s3-wb" transform="translate(460,492)">${charSvg('boy',{scale:1.18,outfit:'uniform',pose:'pose-run'})}</g>
      <g id="s3-wg" transform="translate(560,496)">${charSvg('girl',{scale:1.16,outfit:'uniform',pose:'pose-run'})}</g>
    </g>
    ${kidsAfterSvg}`;
  startAmbient({
    timeOfDay:0,catMode:'active',
    dogMode:isYes?'play':'sit',
    dogX:isYes?360:320,dogY:548
  });

  // Early in S3: Mom sends kids to room ("Go change and wash up!"), they exit bedroom door and return in home clothes
  showSpeech('Mummy','spk-mom','Go change and wash up!',1.08);
  footstepsSfx(false);
  const completeSwap=()=>{
    clearSpeech();
    setOutfit('boy','home');setOutfit('girl','home');
    STORY.uniformHung=true;
    const hu=$('#hung-uniforms'),cw=$('#s3-change-walk'),kaEl=$(isYes?'#s3-kids-a':'#s3-kids-b');
    if(hu)hu.setAttribute('opacity','1');
    if(cw)cw.setAttribute('opacity','0');
    if(kaEl)kaEl.setAttribute('opacity','1');
    ka();
  };
  if(!RM&&window.gsap){
    const tl=gsap.timeline();APP.tweens.push(tl);
    tl.to('#bed-door',{duration:.3,scaleX:.25,ease:'power2.out'},.15)
      .to('#s3-wb',{duration:.75,x:745,opacity:0,ease:'power1.in'},.2)
      .to('#s3-wg',{duration:.75,x:745,opacity:0,ease:'power1.in'},.3)
      .call(completeSwap,null,1.35)
      .to('#bed-door',{duration:.35,scaleX:1,ease:'power2.out'},1.4);
  }else{
    afterMs(900,completeSwap);
  }

  const dur=6600;
  animateTimeOfDay(0,0.78,dur);
  if(!isYes){
    afterMs(2600,()=>{
      const sk=$('#s3-sulk'),hw=$('#s3-hw');
      if(sk)sk.setAttribute('opacity','0');
      if(hw)hw.setAttribute('opacity','1');
    });
  }
  afterMs(dur+350,()=>goScene(4));
}

/* S4: Dad Comes Home (8:30 PM) — key in lock, dog runs & barks, Dad enters in OFFICE CLOTHES -> Choice 2 */
function scene4(cam){
  const fastKids=(STORY.c1==='B');
  setOutfit('boy','home');setOutfit('girl','home');setOutfit('dad','office');setOutfit('mom','home');
  STORY.uniformHung=true;
  setMusicTheme('dad_dinner');
  cam.innerHTML=`
    ${renderHouseRoomSvg({sofa:true,uniformHung:true})}
    ${charSvg('mom',{x:900,y:470,scale:1.52,flip:true,outfit:'home'})}
    <g id="dad-in" transform="translate(88,468)" opacity="0">
      ${charSvg('dad',{scale:1.52,outfit:'office'})}
      <rect x="34" y="18" width="38" height="28" rx="6" fill="#451a03" stroke="#1e293b" stroke-width="2"/>
      <path d="M45,18 V12 H61 V18" fill="none" stroke="#1e293b" stroke-width="2.5"/>
    </g>
    <g id="s4-woof" opacity="0" transform="translate(382,472)">
      <rect x="-44" y="-15" width="88" height="30" rx="13" fill="#fff" stroke="#14202b" stroke-width="2.5"/>
      <text x="0" y="5" text-anchor="middle" font-size="14" font-weight="800" fill="#b45309">Woof! 🐾</text>
    </g>
    <g id="k-boy" transform="translate(720,492)">${charSvg('boy',{scale:1.22,outfit:'home',bag:false,flip:true})}</g>
    <g id="k-girl" transform="translate(635,500)">${charSvg('girl',{scale:1.2,outfit:'home',bag:false,flip:true})}</g>
    <g id="s4-water" opacity="0" transform="translate(362,438)">
      <rect x="-10" y="-14" width="20" height="26" rx="3" fill="#bae6fd" stroke="#0284c7" stroke-width="2.2"/>
      <rect x="-8" y="-3" width="16" height="13" rx="2" fill="#38bdf8"/>
    </g>`;
  startAmbient({timeOfDay:0.78,catMode:'active',dogMode:'door',dogX:480,dogY:552});

  // Key in lock sound -> door opens -> dog runs & barks -> Dad enters!
  keyLockSfx();
  const triggerChoice2=()=>{
    showChoice(2,{
      prompt:'How is Papa feeling after work?',
      a:{title:'“Dad is tired.”',sub:'Kids bring water & rub shoulders · Soft 5-stop suggestion',svg:CH_ART.c2a},
      b:{title:'“Dad is in a happy mood.”',sub:'Dad lifts & spins the kids! · No stop limit',svg:CH_ART.c2b}
    },opt=>{
      if(opt==='A'){
        $('#dad-in').innerHTML=charSvg('dad',{scale:1.52,outfit:'office',tired:true});
        $('#s4-water').setAttribute('opacity','1');
        showSpeech('Papa','spk-dad','Aww, thanks for the water, kids! Let’s keep it relaxed, max 5 places.',.9);
      }else{
        $('#dad-in').innerHTML=charSvg('dad',{scale:1.52,outfit:'office',pose:'pose-wave'});
        $('#k-boy').innerHTML=charSvg('boy',{scale:1.22,outfit:'home',pose:'pose-jump',bag:false});
        $('#k-girl').innerHTML=charSvg('girl',{scale:1.2,outfit:'home',pose:'pose-jump',bag:false});
        if(!RM&&window.gsap)gsap.to('#k-boy,#k-girl',{duration:.5,y:'-=36',yoyo:true,repeat:1,ease:'power2.out'});
        ka();
        showSpeech('Papa','spk-dad','Haha! Come here you two! Let’s plan an unforgettable trip!',.94);
      }
      afterMs(2000,()=>goScene(5));
    });
  };

  if(!RM&&window.gsap){
    const tl=gsap.timeline();APP.tweens.push(tl);
    tl.call(()=>{
        AMBIENT.dogTargetX=370;AMBIENT.dogTargetY=552;
        const wf=$('#s4-woof');if(wf)wf.setAttribute('opacity','1');
        dogBarkSfx();
      },null,.25)
      .to('#room-door',{duration:.45,scaleX:.22,ease:'power2.out'},.35)
      .to('#dad-in',{duration:.9,x:278,opacity:1,ease:'power2.out'},.45)
      .call(()=>{
        $('#k-boy').innerHTML=charSvg('boy',{scale:1.22,outfit:'home',pose:'pose-run',bag:false,flip:true});
        $('#k-girl').innerHTML=charSvg('girl',{scale:1.2,outfit:'home',pose:'pose-run',bag:false,flip:true});
      })
      .to('#k-boy',{duration:fastKids?.55:.9,x:385,ease:'power2.out'})
      .to('#k-girl',{duration:fastKids?.6:.95,x:455,ease:'power2.out'},fastKids?'-=0.5':'-=0.82')
      .call(()=>{
        $('#k-boy').innerHTML=charSvg('boy',{scale:1.22,outfit:'home',pose:'pose-jump',bag:false,flip:true});
        $('#k-girl').innerHTML=charSvg('girl',{scale:1.2,outfit:'home',pose:'pose-jump',bag:false,flip:true});
        const wf=$('#s4-woof');if(wf)wf.setAttribute('opacity','0');
        showSpeech('Aarav & Diya','spk-boy',fastKids?'Papa! Finally! We waited all evening for you!':'Papa! You’re home!',1.28);
      })
      .call(triggerChoice2,null,'+=1.7');
  }else{
    $('#dad-in').setAttribute('transform','translate(278,468)');$('#dad-in').setAttribute('opacity','1');
    $('#k-boy').setAttribute('transform','translate(385,492)');$('#k-girl').setAttribute('transform','translate(455,500)');
    showSpeech('Aarav & Diya','spk-boy',fastKids?'Papa! Finally! We waited all evening for you!':'Papa! You’re home!',1.25);
    afterMs(1500,triggerChoice2);
  }
}

/* S5: Dinner Table Discussion (9:00 PM) — Dad changes office->kurta via bedroom door, dinner clinks -> Choice 3 */
function scene5(cam){
  const hn=APP.homeCity.name,dn=APP.place.name;
  setOutfit('boy','home');setOutfit('girl','home');setOutfit('mom','home');setOutfit('dad','kurta');
  STORY.uniformHung=true;
  setMusicTheme('dad_dinner');
  cam.innerHTML=`
    ${renderHouseRoomSvg({sofa:false,uniformHung:true})}
    <g id="s5-dad-swap" opacity="1">
      <g id="s5-dad-office" transform="translate(650,454)">${charSvg('dad',{scale:1.38,outfit:'office'})}</g>
    </g>
    <g id="s5-dad-seat" opacity="0">${charSvg('dad',{x:450,y:454,scale:1.38,pose:'pose-sit',outfit:'kurta'})}</g>
    ${charSvg('boy',{x:552,y:472,scale:1.12,pose:'pose-sit',outfit:'home',bag:false})}
    ${charSvg('girl',{x:665,y:474,scale:1.1,pose:'pose-sit',outfit:'home',bag:false})}
    ${charSvg('mom',{x:768,y:454,scale:1.38,pose:'pose-sit',flip:true,outfit:'home'})}
    ${renderDinnerTableSvg()}
    <!-- Dad's Thought Bubble with Stylized India Map (HOME -> DESTINATION) -->
    <g id="dad-thought" transform="translate(360,210)" opacity="0">
      <circle cx="52" cy="112" r="8" fill="#fff" stroke="#1e3a5f" stroke-width="2.5"/>
      <circle cx="32" cy="86" r="13" fill="#fff" stroke="#1e3a5f" stroke-width="2.5"/>
      <ellipse cx="0" cy="0" rx="135" ry="74" fill="#fff" stroke="#1e3a5f" stroke-width="3.5"/>
      <path d="M-28,-50 L8,-44 L30,-16 L18,10 L4,46 L-12,48 L-28,16 L-44,-8 L-34,-34 Z" fill="#fef3c7" stroke="#d97706" stroke-width="2.2"/>
      <path d="M-12,-22 Q16,-8 -4,24" fill="none" stroke="#2563eb" stroke-width="3.5" stroke-dasharray="5 4"/>
      <circle cx="-12" cy="-22" r="5" fill="#dc2626"/><circle cx="-4" cy="24" r="5" fill="#15803d"/>
      <text x="0" y="56" text-anchor="middle" font-size="13" font-weight="800" fill="#1e3a5f">${esc(hn)} → ${esc(dn)}</text>
    </g>`;
  startAmbient({timeOfDay:0.85,catMode:'active',dogMode:'dinner',dogX:275,dogY:596});
  plateClinksSfx();

  // Brief Dad office -> kurta swap at bedroom door
  if(!RM&&window.gsap){
    gsap.timeline()
      .to('#bed-door',{duration:.25,scaleX:.25},.05)
      .to('#s5-dad-office',{duration:.45,x:742,opacity:0},.1)
      .call(()=>{const s=$('#s5-dad-seat'),w=$('#s5-dad-swap');if(s)s.setAttribute('opacity','1');if(w)w.setAttribute('opacity','0')},null,.65)
      .to('#bed-door',{duration:.25,scaleX:1},.7);
  }else{
    $('#s5-dad-seat').setAttribute('opacity','1');$('#s5-dad-swap').setAttribute('opacity','0');
  }

  const triggerChoice3=()=>{
    showChoice(3,{
      prompt:'What does Papa say about the budget?',
      a:{title:'“Dad worries about money.”',sub:'Sets a Budget Cap in Mom’s diary + smart savings suggestion',svg:CH_ART.c3a},
      b:{title:'“Let’s plan a big trip!”',sub:'No budget cap — pick as many attractions as you like!',svg:CH_ART.c3b}
    },opt=>{
      if(opt==='A'){
        showSpeech('Papa','spk-dad',`Let’s definitely go to ${dn}, but we’ll stick to a smart family budget!`,.88);
      }else{
        showSpeech('Papa','spk-dad',`Let’s plan a big trip to ${dn}! Pick as many places as you like!`,.94);
      }
      afterMs(1700,()=>goScene(6));
    });
  };

  showSpeech('Aarav & Diya','spk-boy',`Papa, our vacation started! Please take us to ${dn}!`,1.28);
  afterMs(1900,()=>{
    showSpeech('Mummy','spk-mom',`From ${hn} to ${dn} — we can find the shortest sightseeing route too!`,1.08);
    afterMs(1800,()=>{
      const th=$('#dad-thought');
      if(th){
        if(!RM&&window.gsap)gsap.to(th,{duration:.45,opacity:1,ease:'back.out(1.4)'});
        else th.setAttribute('opacity','1');
      }
      tone(520,.14,'sine',.05);
      showSpeech('Papa','spk-dad',`Hmm… ${hn} to ${dn}… let me think about the route and costs.`,.9);
      afterMs(1800,triggerChoice3);
    });
  });
}

/* S6: After Dinner — Dad opens laptop on sofa + Mom brings diary -> Zoom INTO screen -> Intercity / Planner */
function scene6(cam){
  const dn=APP.place.name,ic=APP.intercity;
  setOutfit('boy','home');setOutfit('girl','home');setOutfit('dad','kurta');setOutfit('mom','home');
  STORY.uniformHung=true;
  setMusicTheme('dad_dinner');
  cam.innerHTML=`
    ${renderHouseRoomSvg({sofa:true,uniformHung:true})}
    ${charSvg('dad',{x:435,y:410,scale:1.3,pose:'pose-sit',outfit:'kurta'})}${charSvg('mom',{x:605,y:410,scale:1.3,pose:'pose-sit',outfit:'home'})}
    ${charSvg('boy',{x:345,y:455,scale:1.08,outfit:'home',bag:false})}${charSvg('girl',{x:695,y:455,scale:1.08,outfit:'home',bag:false})}
    <rect x="330" y="510" width="420" height="24" rx="8" fill="#7c2d12" stroke="#451a03" stroke-width="3"/>
    <rect x="360" y="534" width="18" height="86" fill="#451a03"/><rect x="702" y="534" width="18" height="86" fill="#451a03"/>
    <!-- Mom's Diary beside the laptop -->
    <g transform="translate(686,496) rotate(7)">
      <rect x="-26" y="-16" width="52" height="34" rx="4" fill="#fffdf5" stroke="#9a3412" stroke-width="2.5"/>
      <line x1="-18" y1="-6" x2="18" y2="-6" stroke="#93c5fd" stroke-width="2"/><line x1="-18" y1="2" x2="14" y2="2" stroke="#93c5fd" stroke-width="2"/><line x1="-18" y1="10" x2="10" y2="10" stroke="#dc2626" stroke-width="2"/>
    </g>
    <!-- Dad's Open Laptop showing Map -->
    <g id="s6-laptop" transform="translate(525,484)">
      <rect x="-126" y="-56" width="252" height="96" rx="10" fill="#1e293b" stroke="#0f172a" stroke-width="4"/>
      <rect x="-116" y="-46" width="232" height="76" rx="6" fill="#ecfeff"/>
      <path d="M-86,6 Q-26,-26 30,4 T100,-10" fill="none" stroke="#16a34a" stroke-width="5" stroke-dasharray="9 6"/>
      <circle cx="-84" cy="6" r="7.5" fill="#dc2626"/><circle cx="-18" cy="-14" r="6.5" fill="#2563eb"/><circle cx="42" cy="8" r="6.5" fill="#ea580c"/><circle cx="92" cy="-10" r="6.5" fill="#7c3aed"/>
      <text x="0" y="23" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1e3a5f">🗺 ${esc(dn.toUpperCase())} PLANNER</text>
      <polygon points="-138,40 138,40 150,52 -150,52" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
    </g>`;
  startAmbient({timeOfDay:0.9,catMode:'active',dogMode:'sit',dogX:245,dogY:562});
  showSpeech('Papa','spk-dad',ic.sameCity?`A trip in our own city! Let’s open the ${dn} map!`:`Let’s check the journey from ${APP.homeCity.name} to ${dn} on my laptop!`,.9);
  const nextSc=ic.sameCity?7:65;
  if(!RM&&window.gsap){
    const tl=gsap.timeline();APP.tweens.push(tl);
    tl.from('#s6-laptop',{duration:.6,scale:.25,opacity:0,ease:'back.out(1.6)'},.12)
      .to(cam,{duration:1.45,scale:5.4,x:555,y:-650,ease:'power2.in'},1.4)
      .call(()=>goScene(nextSc));
  }else{
    afterMs(RM?1100:2200,()=>goScene(nextSc));
  }
}

/* Scene 65 (Outbound) & Scene 85 (Return): Intercity India Overview Map */
let icMap=null,icLayer=null,icRaf=0,icFallback=false;
function stopIntercityAnim(){if(icRaf){cancelAnimationFrame(icRaf);icRaf=0}}
function showIntercityLeg(isReturn){
  const ic=APP.intercity;
  if(ic.sameCity){goScene(isReturn?9:7);return}
  setMusicTheme(ic.mode==='train'?'travel_train':ic.mode==='flight'?'travel_flight':'travel_car');
  if(ic.mode==='train')trainWhistleSfx();
  else if(ic.mode==='flight')cabinChimeSfx();
  else carHornSfx();
  const from=isReturn?{name:APP.place.name,lat:APP.place.home.lat,lon:APP.place.home.lon}:APP.homeCity;
  const to=isReturn?APP.homeCity:{name:APP.place.name,lat:APP.place.home.lat,lon:APP.place.home.lon};
  $('#ic-title').textContent=`${ic.icon} ${isReturn?'Heading Back Home':'Intercity Journey'}: ${from.name} → ${to.name}`;
  $('#ic-sub').textContent=`${ic.label} · ${ic.km.toLocaleString('en-IN')} km · Est. ~${ic.hrs.toFixed(1)} h one way`;
  $('#btn-ic-next').textContent=isReturn?'Arrive Home 🏠 ▶':'Open '+APP.place.name+' Map ▶';
  $('#btn-ic-next').onclick=()=>{stopIntercityAnim();goScene(isReturn?9:7)};

  if(window.L&&!icFallback){
    if(!icMap){
      icMap=L.map('ic-map',{zoomControl:false}).setView([22,79],5);
      const tl=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap contributors',maxZoom:12});
      let errN=0;tl.on('tileerror',()=>{if(++errN>=4){icFallback=true;$('#intercity-view').classList.add('fallback');renderIcFallback(from,to,ic,1)}});
      tl.addTo(icMap);
      icLayer=L.layerGroup().addTo(icMap);
    }
    icLayer.clearLayers();
    afterMs(60,()=>{
      icMap.invalidateSize();
      icMap.fitBounds([[from.lat,from.lon],[to.lat,to.lon]],{padding:[90,90],maxZoom:7});
      const arc=[];
      const midLat=(from.lat+to.lat)/2+Math.abs(to.lon-from.lon)*.16;
      const midLon=(from.lon+to.lon)/2;
      for(let i=0;i<=40;i++){const t=i/40,u=1-t;arc.push([u*u*from.lat+2*u*t*midLat+t*t*to.lat,u*u*from.lon+2*u*t*midLon+t*t*to.lon])}
      L.polyline(arc,{color:'#14202b',weight:8,opacity:.85}).addTo(icLayer);
      L.polyline(arc,{color:isReturn?'#15803d':'#2563eb',weight:4.5,dashArray:'10 8'}).addTo(icLayer);
      const mkPin=(p,col,lbl)=>L.marker([p.lat,p.lon],{icon:L.divIcon({className:'pin-wrap',iconSize:[0,0],html:`<div class="pin"><div class="pin-bubble" style="background:${col};color:#fff">${lbl}</div><div class="pin-tip"></div></div>`})}).addTo(icLayer);
      mkPin(from,isReturn?'#15803d':'#dc2626',(isReturn?'🧳 ':'🏠 ')+esc(from.name));
      mkPin(to,isReturn?'#dc2626':'#15803d',(isReturn?'🏠 ':'🧳 ')+esc(to.name));
      const vehMk=L.marker(arc[0],{icon:L.divIcon({className:'car-icon',iconSize:[0,0],html:`<div style="font-size:30px;transform:translate(-15px,-18px);filter:drop-shadow(0 3px 5px rgba(0,0,0,.35))">${ic.icon}</div>`}),zIndexOffset:1200}).addTo(icLayer);
      if(RM){vehMk.setLatLng(arc[arc.length-1]);return}
      const t0=performance.now(),dur=2200;
      const step=(now)=>{
        const p=Math.max(0,Math.min(1,(now-t0)/dur)),idx=Math.min(arc.length-1,Math.floor(p*(arc.length-1)));
        vehMk.setLatLng(arc[idx]);
        if(p<1)icRaf=requestAnimationFrame(step);
        else{if(ic.mode==='flight')cabinChimeSfx();afterMs(650,()=>{if(APP.scene===(isReturn?85:65))goScene(isReturn?9:7)})}
      };
      icRaf=requestAnimationFrame(step);
    });
  }else{
    icFallback=true;$('#intercity-view').classList.add('fallback');
    renderIcFallback(from,to,ic,1);
    afterMs(2200,()=>{if(APP.scene===(isReturn?85:65))goScene(isReturn?9:7)});
  }
}
function renderIcFallback(from,to,ic,t){
  const proj=(la,lo)=>[140+(lo-68)/(97.6-68)*620,560-(la-6.4)/(37.6-6.4)*480];
  const [x1,y1]=proj(from.lat,from.lon),[x2,y2]=proj(to.lat,to.lon);
  const mx=(x1+x2)/2,my=(y1+y2)/2-60;
  $('#ic-svg-fb').innerHTML=`<rect width="900" height="640" fill="#e8f1f8"/>
    <path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}" fill="none" stroke="#14202b" stroke-width="8"/>
    <path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}" fill="none" stroke="#2563eb" stroke-width="4.5" stroke-dasharray="10 8"/>
    <circle cx="${x1}" cy="${y1}" r="11" fill="#dc2626" stroke="#14202b" stroke-width="3"/><text x="${x1}" y="${y1+26}" text-anchor="middle" font-size="14" font-weight="800">${esc(from.name)}</text>
    <circle cx="${x2}" cy="${y2}" r="11" fill="#15803d" stroke="#14202b" stroke-width="3"/><text x="${x2}" y="${y2+26}" text-anchor="middle" font-size="14" font-weight="800">${esc(to.name)}</text>
    <text x="${mx}" y="${my-8}" text-anchor="middle" font-size="28">${ic.icon}</text>`;
}

/* S9: Back Home, Late Night — dark room, kids in PAJAMAS asleep, travel bags by door, gentle fading lullaby, Memories + outfit icons + Spent ✓ Diary */
function scene9(cam){
  setOutfit('boy','pajama');setOutfit('girl','pajama');setOutfit('dad','kurta');setOutfit('mom','home');
  STORY.uniformHung=true;
  setMusicTheme('night_lullaby',{fadeOutSec:9});
  cam.innerHTML=`
    ${renderHouseRoomSvg({sofa:true,petSleep:true,uniformHung:true,travelBags:true})}
    ${charSvg('dad',{x:460,y:408,scale:1.28,pose:'pose-sit',outfit:'kurta'})}${charSvg('mom',{x:620,y:408,scale:1.28,pose:'pose-sit',outfit:'home'})}
    ${charSvg('boy',{x:370,y:442,scale:1.0,pose:'pose-sleep',outfit:'pajama',bag:false})}${charSvg('girl',{x:705,y:442,scale:1.0,pose:'pose-sleep',outfit:'pajama',bag:false})}
    <text class="zzz" x="392" y="368" font-size="22" font-weight="800" fill="#fde047">Z</text>
    <text class="zzz" x="412" y="348" font-size="16" font-weight="800" fill="#fde047" style="animation-delay:.8s">z</text>
    <text class="zzz" x="728" y="368" font-size="22" font-weight="800" fill="#fde047" style="animation-delay:.4s">Z</text>`;
  startAmbient({timeOfDay:1,catMode:'sleep',dogMode:'sleep',dogX:535,dogY:528});

  const p=APP.plan,pl=APP.place,b=APP.budget||(p?computeBudget(p,APP.compare,APP.homeCity,pl,APP.intercity):null);
  $('#mem-place').textContent=pl.name;
  $('#mem-story-path').textContent=`📖 ${storySummaryText()}`;
  $('#mem-route-sub').textContent=`From ${APP.homeCity.name}, ${APP.homeCity.state} · ${p?p.cost.toFixed(1)+' km local · '+ALGO_META[p.algo].short:''}`;
  const visited=(p?p.order.slice(1).map(i=>p.nodes[i]):pl.spots.slice(0,4));
  renderMemCollage(visited);
  if(b){
    const capNote=b.hasCap?`<div class="md-row" style="color:${b.overCap?'#dc2626':'#15803d'};font-weight:700"><span>Budget Cap (${fmINR(b.budgetCap)})</span><span>${b.overCap?'Over by '+fmINR(Math.abs(b.remaining)):'Saved '+fmINR(b.remaining)}</span></div>`:'';
    $('#mem-diary').innerHTML=`<h3>📔 Trip Diary — Spent</h3>`
      +b.lines.map(l=>`<div class="md-row"><span>${l.label.split('(')[0].trim()}</span><span>${fmINR(l.cost)}<span class="tick">Spent ✓</span></span></div>`).join('')
      +`<div class="md-row"><span>Misc / Buffer (${RATES.bufferPct}%)</span><span>${fmINR(b.buffer)}<span class="tick">✓</span></span></div>`
      +`<div class="md-row tot"><span>Grand Total</span><span>${fmINR(b.grandTotal)} ✓</span></div>`
      +capNote;
  }else{
    $('#mem-diary').innerHTML=`<h3>📔 Welcome Home!</h3><div class="md-row"><span>Safe return to ${esc(APP.homeCity.name)}</span><span class="tick">✓</span></div>`;
  }
  $('#mem-overlay').classList.add('show');$('#mem-overlay').setAttribute('aria-hidden','false');
  fanfare();
}


/* Original, species-specific articulated vector artwork for the Чешуя atlas. */
(() => {
  const svg = (id, parts) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 140" aria-hidden="true" focusable="false" class="reptile-art reptile-${id}" stroke-linecap="round" stroke-linejoin="round">${parts}</svg>`;
  const limb = (which, x, y, d, toes, shade, border, ridge='') => `<g class="leg leg-${which}" style="transform-box:view-box;transform-origin:${x}px ${y}px"><path d="${d}" fill="${shade}" stroke="${border}" stroke-width="1.25"/><path d="${toes}" fill="none" stroke="${border}" stroke-width="2.05"/>${ridge ? `<path d="${ridge}" fill="none" stroke="#f3e8c7" stroke-width="1.15" opacity=".48"/>`:''}</g>`;
  const tail = (x,y,parts) => `<g class="tail" style="transform-box:view-box;transform-origin:${x}px ${y}px">${parts}</g>`;
  window.LIZARD_OTHER_ART = {
    agama: svg("agama",
      tail(101,76,`<path d="M108 61C87 68 67 72 46 73C31 73 18 68 10 60C15 75 29 81 49 84C70 88 90 84 108 88Z" fill="#9d7450" stroke="#493a29" stroke-width="1.35"/><path d="M103 68C72 79 44 79 24 72" fill="none" stroke="#e1c08e" stroke-width="1.5"/><path d="M76 72l2 12m-18-9 2 10m-17-10 1 8m-14-10-1 6" fill="none" stroke="#654730" stroke-width="2.2" opacity=".8"/>`) +
      limb("bl",111,65,"M111 64Q99 54 94 44Q94 40 102 37L114 31Q119 31 119 35L107 45Q111 54 124 59Z","M114 32l8-5m-6 7 11-2m-11 5 10 2","#8a6244","#463729","M110 57l-10-12") +
      limb("fl",179,64,"M177 65Q177 51 185 44L199 37Q204 36 206 41L193 50Q190 56 191 66Z","M200 37l10-6m-7 9 12-1m-13 4 11 4","#b08356","#4d3827","M184 55l8-9") +
      `<g class="body">
      <path d="M96 78Q103 58 128 53Q144 48 164 51L184 48Q194 39 207 35Q218 35 235 44L247 57Q248 63 240 67L222 78L204 84Q194 92 181 92L166 96Q146 102 123 99Q104 95 96 78Z" fill="#b89362" stroke="#4b3928" stroke-width="1.6"/>
      <path d="M98 78Q125 91 164 87Q194 87 209 71L239 61Q238 71 221 78L204 84Q193 95 168 96Q141 105 121 98Q104 95 98 78Z" fill="#76553b" opacity=".8"/>
      <path d="M105 64l6-8 3 6 8-10 3 7 9-10 4 7 8-9 4 6 9-7 4 5 10-7 4 6 9-7 3 6" fill="#ae8758" stroke="#4b3928" stroke-width="1.2"/>
      <path d="M201 63Q211 70 234 64L226 74l-2 7-5-3-4 8-4-4-5 8-4-4-5 8-5-4-5 4 2-12Q192 73 201 63Z" fill="#584435" stroke="#403327" stroke-width="1.15"/>
      <path d="M195 68l2 16m6-14 3 14m6-13 2 8m6-10 2 6" fill="none" stroke="#9e7e59" stroke-width="1.15"/>
      <path d="M110 71Q137 55 174 61Q190 61 197 56" fill="none" stroke="#ead2a0" stroke-width="2.3" opacity=".8"/>
      <path d="M113 79q15-9 31-4t35-5M119 88q16-10 36-4t30-7M132 61l7 7 8-9 8 6 9-7 8 5" fill="none" stroke="#715338" stroke-width="3" opacity=".72"/>
      <path d="M205 40Q224 37 237 48L244 57Q230 65 212 63Q206 55 205 40Z" fill="#c69a62" opacity=".93"/>
      <path d="M203 59Q223 65 245 57M228 48l8 3" fill="none" stroke="#5d422c" stroke-width="1.5"/>
      <ellipse cx="225" cy="48.5" rx="5.6" ry="5.1" fill="#d6a146" stroke="#4b3426" stroke-width="1"/>
      <ellipse cx="226.5" cy="48.5" rx="2.2" ry="3" fill="#25221b"/><circle cx="227.3" cy="46.9" r="1" fill="#ffffff"/>
      <circle cx="239" cy="53.5" r="1.4" fill="#4d3728"/>
      <path d="M205 43l-4 5 3 5m5-9 3 4m-7 8 5 1M150 76l3-3m18-9 3 3m-44 12 4 2" fill="none" stroke="#7d5838" stroke-width="1.3"/>
      </g>` +
      limb("br",116,89,"M113 84Q101 88 95 96L101 110L117 118Q122 117 123 113L110 103L122 93Z","M118 116l8 8m-5-10 12 5m-13-7 13 0","#9e744f","#493729","M111 88q-9 6-7 13") +
      limb("fr",179,84,"M175 78Q164 87 169 99L181 113L201 116Q208 114 207 110L192 104Q186 95 193 87Z","M202 113l10 8m-7-10 14 4m-14-7 15-1","#b28a5d","#4b372a","M181 86q-8 8-3 15")
    ),
    chameleon: svg("chameleon",
      tail(103,69,`<path d="M113 59C87 58 76 79 67 92C52 113 20 117 12 96C1 65 35 50 51 68C61 81 48 94 38 86C28 78 39 72 43 78C40 65 23 73 25 86C26 99 42 105 57 94C69 85 77 63 88 55C98 48 108 49 116 52Z" fill="#489477" stroke="#294c42" stroke-width="1.45"/><path d="M108 61C85 58 78 86 65 98C43 118 16 103 20 82C23 68 37 64 45 74" fill="none" stroke="#9eb76e" stroke-width="2.2"/><path d="M83 69l4 4m-14 12 4 4m-19 10 2 4m-20 1-2 4m-15-15-4-1m1-12-3-3" fill="none" stroke="#a6604e" stroke-width="3.5" opacity=".8"/>`) +
      limb("bl",119,71,"M117 65Q107 78 112 90L123 106L137 107L140 103L130 99L123 85L132 75Z","M135 105l8-4m-8 7 9 2","#467c65","#274b3e","M120 78l-3 10") +
      limb("fl",178,65,"M175 60Q182 71 191 78L184 95L195 103L200 101L194 94L201 75Q194 61 188 56Z","M196 100l8-4m-7 7 9 3","#5c8060","#294a3b","M187 72l8 5") +
      `<g class="body">
      <path d="M97 60Q104 35 125 24Q150 13 175 33L185 40L189 23Q201 30 210 42L222 47Q238 51 248 65Q243 72 232 74L219 75Q210 89 195 92L178 91Q152 105 124 97Q99 88 97 60Z" fill="#57ab86" stroke="#244d3b" stroke-width="1.65"/>
      <path d="M100 58l4-13 4 4 3-13 5 5 4-13 5 4 5-12 5 6 6-9 4 6 7-5 3 7 9-3 2 8 9 1 5 8" fill="#7db477" stroke="#31523d" stroke-width="1.35"/>
      <path d="M105 66Q123 77 139 78Q163 84 186 70L217 76Q199 95 178 91Q153 105 124 97Q107 90 105 66Z" fill="#2b7470" opacity=".72"/>
      <path d="M115 45Q128 37 130 29L138 25Q134 42 143 53L131 69L120 64Z M147 27L155 29Q157 42 166 48L158 62L152 58Q146 44 147 27Z M175 37l11 6-3 15-12 11-3-9Z M133 81l13-10 13 4-8 17-11 3Z M162 86l9-15 11 0-5 20-10 5Z" fill="#a45746" opacity=".9"/>
      <path d="M104 60Q123 63 142 62Q165 61 184 58L214 67" stroke="#d7c36e" stroke-width="4.3" fill="none"/>
      <path d="M104 60Q128 61 149 60Q166 61 181 57" stroke="#f2dfa0" stroke-width="1.4" fill="none" opacity=".7"/>
      <path d="M190 27Q204 35 213 47L239 54L247 64Q234 70 222 72Q213 86 195 91L180 83Q193 65 187 45Z" fill="#79b577" stroke="#31523d" stroke-width="1"/>
      <path d="M188 55q17-14 29-8l9 11 12-2 3 7-14 4-12 11-13-2-10 9Z" fill="#a45343" opacity=".9"/>
      <path d="M205 75Q225 70 245 65" fill="none" stroke="#e7d185" stroke-width="2"/>
      <circle cx="207" cy="57" r="12" fill="#a64f43" stroke="#38674c" stroke-width="1.4"/><circle cx="207" cy="57" r="7.5" fill="#7cab68"/><circle cx="209.4" cy="57" r="4.4" fill="#243f31"/><circle cx="210.8" cy="55" r="1.35" fill="#f3ead0"/>
      <path d="M195 52l5-3m-1 13 4 3m7-16 4 3m0 9 3-2M189 84l10-1 4-4m29-20 3 1" fill="none" stroke="#315d4a" stroke-width="1.15"/>
      <circle cx="240" cy="60" r="1.2" fill="#3b5940"/>
      <path d="M114 52h4m-3 17 4 2m25-23 4 2m-7-8 4 2m24 13 4 2m-9 15 3 2m-7 14 3 2" fill="none" stroke="#d4e4ae" stroke-width="1.3" opacity=".9"/>
      </g>` +
      limb("br",124,86,"M121 81Q112 90 110 99L94 111Q91 115 96 117L110 111Q119 106 122 99L138 93Z","M98 114l-8 6m5-4 3 7","#70a27b","#29493d","M122 91l-9 10") +
      limb("fr",181,84,"M174 80Q165 90 174 98L188 107L184 120Q185 124 190 123L196 111Q197 106 191 102L184 94L191 84Z","M188 120l7 6m-9-5-2 7","#6aa582","#294c3c","M177 91l7 8")
    ),
    iguana: svg("iguana",
      tail(109,76,`<path d="M114 57Q91 59 72 67Q48 80 22 80L9 73Q20 91 44 92Q71 91 91 86L115 89Z" fill="#424f4e" stroke="#243334" stroke-width="1.55"/><path d="M111 67Q76 72 54 84Q30 89 17 81" fill="none" stroke="#82918a" stroke-width="1.7"/><path d="M58 76l7-9 3 5 8-12 3 6 8-13 3 7 7-12 4 6 8-10 3 7" fill="#64726b" stroke="#293a38" stroke-width="1.1"/><path d="M38 81l4 9m15-13 4 12m14-19 6 15m10-21 7 18" fill="none" stroke="#b37c55" stroke-width="2.5" opacity=".55"/>`) +
      limb("bl",121,61,"M119 57Q108 45 100 44L87 29Q84 25 89 22L103 35Q113 37 127 48Z","M88 25l-9-5m8 7-12 1m13 1-10 5","#485956","#253635","M115 47l-14-8") +
      limb("fl",180,58,"M176 54Q175 44 190 37L203 25Q209 22 212 26L204 39Q198 48 189 61Z","M206 27l9-7m-6 8 13-1m-13 5 11 4","#69736a","#2c3936","M187 49l14-10") +
      `<g class="body">
      <path d="M99 77Q94 59 119 48Q149 32 174 44L189 46Q201 37 220 39Q233 39 246 49L249 61L241 73L220 81Q205 85 192 88L172 94Q146 110 117 99Q102 94 99 77Z" fill="#4a5855" stroke="#243535" stroke-width="1.6"/>
      <path d="M111 50l3-12 5 6 7-15 4 8 8-14 4 8 8-13 5 11 8-12 4 12 8-10 3 12 8-9 3 12 7-8 2 9 6-6 3 7" fill="#8a9384" stroke="#303e3a" stroke-width="1.35"/>
      <path d="M105 78Q126 94 160 87Q190 87 204 72L239 62Q241 72 218 82Q202 86 188 89L169 97Q141 108 118 99Q107 93 105 78Z" fill="#32413f"/>
      <path d="M120 55l8 9-7 16 13 8 10-16 5-12-10-10Z M157 47l-6 12 7 8 13-3 7-12Z M168 73l11 0 10 8-12 10-13-5Z M195 54l8-9 10 2 5 9-10 11-9-4Z" fill="#9d634c" opacity=".8"/>
      <path d="M105 72Q118 54 147 48Q172 41 185 52" fill="none" stroke="#a6a69a" stroke-width="2.2" opacity=".6"/>
      <path d="M120 61l5-5m2 12 4-4m-12 14 6-2m12-18 5-4m2 14 5-3m-9 13 3-3m12 6 5-4m3-15 4-2m9 7 3 3m-8 12 5-5m15-13 5 2" stroke="#b5b4a1" stroke-width="1.6" fill="none" opacity=".65"/>
      <path d="M197 45Q216 34 232 42L245 49L249 61L241 73L218 81Q204 82 195 73Q202 61 197 45Z" fill="#727c71" stroke="#34433e" stroke-width="1.1"/>
      <path d="M205 70Q225 75 247 61M207 43l1 7m9-7 3 4m12 4 6 3m-23 14 3-3m9 5 4-3" stroke="#394640" stroke-width="1.35" fill="none"/>
      <ellipse cx="226" cy="53" rx="4.5" ry="4.2" fill="#c2a15f" stroke="#2e3b38" stroke-width="1"/><circle cx="227" cy="53" r="2" fill="#1e2826"/><circle cx="227.5" cy="51.6" r=".75" fill="#f5f0d7"/><circle cx="242" cy="56" r="1.3" fill="#34413c"/>
      <path d="M241 48l-4-5 5 1 2 4m-11-7-4-4 5 1" fill="#d2c8a9" stroke="#485047" stroke-width="1"/>
      </g>` +
      limb("br",119,87,"M115 80Q103 82 98 92L100 105L90 119Q91 124 97 124L111 112Q116 108 116 100L131 91Z","M96 120l-8 7m10-4-2 9m6-11 6 9","#53625d","#263632","M112 87q-7 7-7 13") +
      limb("fr",182,84,"M175 78Q166 85 170 99L177 107L191 118Q198 118 199 113L188 102Q190 93 197 87Z","M192 116l6 10m-3-12 11 9m-11-12 15 4","#748176","#293a37","M181 84q-7 8-3 15")
    ),
    skink: svg("skink",
      tail(103,77,`<path d="M115 57Q93 56 76 63Q44 75 18 69Q6 67 5 65Q12 82 35 85Q70 89 92 99L114 98Z" fill="#8e8d77" stroke="#3b403d" stroke-width="1.5"/><path d="M109 65Q85 63 68 73Q41 81 22 76" fill="none" stroke="#d0c3a2" stroke-width="2"/><path d="M39 75l-3 7m22-8-3 11m23-17-4 20m23-25-3 29" fill="none" stroke="#4a5049" stroke-width="5" stroke-linecap="butt" opacity=".9"/>`) +
      limb("bl",119,62,"M117 59Q110 50 104 48L94 40Q89 40 90 44L99 53Q102 61 110 67Z","M94 41l-7-3m7 6-8 0m10 3-7 2","#77796c","#444741","M109 55l-8-5") +
      limb("fl",185,59,"M183 55Q183 46 191 43L201 38Q206 39 204 43L195 50Q193 59 191 64Z","M202 39l7-4m-5 7 8 0m-9 3 7 3","#a2a08a","#444741","M190 51l5-4") +
      `<g class="body">
      <path d="M96 78Q97 55 125 50Q154 43 172 49L188 50Q198 37 216 40Q229 42 243 55L249 64L247 74Q235 82 217 85L194 86Q176 101 151 105Q118 108 103 94Q97 88 96 78Z" fill="#a5a18a" stroke="#40463f" stroke-width="1.7"/>
      <path d="M100 83Q124 101 152 98Q174 96 194 83Q216 83 247 72Q241 84 221 86L194 86Q176 101 151 105Q118 108 103 94Z" fill="#656b60"/>
      <path d="M108 58Q115 56 123 54L129 99L115 98L108 84Z M137 49L148 48L158 102L144 104Z M165 48L176 51L186 90L174 98Z M187 50L196 49L204 83L194 86Z" fill="#535b55" opacity=".96"/>
      <path d="M109 63Q121 60 128 63M135 59q9-4 15-1m10 6q12-3 17 0m12-2 11-5M114 76q10-2 16 1m16-2 10 2m14-2 11 0" fill="none" stroke="#d7c9a7" stroke-width="1.65" opacity=".83"/>
      <path d="M197 45Q206 39 218 40Q232 43 243 55L249 64L247 74Q232 82 216 84L197 84Q190 69 197 45Z" fill="#adab95" stroke="#596058" stroke-width="1.1"/>
      <path d="M198 58Q213 53 225 53Q236 54 243 62L232 65Q217 62 205 72Z" fill="#515d55"/>
      <path d="M204 46l6 6 6-7 6 6 6-4m-18 20 7 6 8-6 7 5m-38 2 7 5 6-4" fill="none" stroke="#7d8378" stroke-width="1.25"/>
      <path d="M211 75Q229 79 247 68" fill="none" stroke="#3f5149" stroke-width="1.6"/><ellipse cx="226" cy="57" rx="4.2" ry="3.6" fill="#c49a5e" stroke="#43463d" stroke-width="1"/><circle cx="227" cy="57" r="1.8" fill="#232c25"/><circle cx="227.5" cy="55.8" r=".7" fill="#fff"/><circle cx="242" cy="61" r="1.25" fill="#50564e"/>
      <path d="M246 68Q253 68 256 73Q257 75 253 76L245 72Z" fill="#537fc2" stroke="#385986" stroke-width=".8"/>
      <path d="M115 68l3 2m4 10 3 2m20-15 4 2m3 14 4 2m18-18 3 2m5 13 3 2" stroke="#d6d3be" stroke-width="1.2" fill="none" opacity=".65"/>
      </g>` +
      limb("br",122,92,"M118 86Q109 89 107 97L98 105Q97 109 102 111L112 104Q118 101 120 96L132 93Z","M100 107l-7 6m9-4-2 7m4-8 5 5","#858c7a","#454d46","M114 95l-7 7") +
      limb("fr",182,86,"M177 81Q168 87 172 96L181 105L191 106Q196 104 194 100L186 97L189 87Z","M189 104l6 6m-4-8 9 2m-8-5 9-2","#a4a48f","#475149","M180 87l1 10")
    )
  };
})();

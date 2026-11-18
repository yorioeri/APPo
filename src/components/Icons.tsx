import React from 'react';

export type IconName =
  | 'home'
  | 'heart'
  | 'cam'
  | 'shield'
  | 'chat'
  | 'mic'
  | 'gear'
  | 'vol'
  | 'prev'
  | 'next'
  | 'pp'
  | 'check'
  | 'moon'
  | 'phone'
  | 'bulb'
  | 'list'
  | 'zoom'
  | 'x'
  | 'stop'
  | 'alert'
  | 'no'
  | 'sun'
  | 'pill'
  | 'plus'
  | 'bolt'
  | 'img'
  | 'elder'
  | 'minus'
  | 'back';

export const AppIcon: React.FC<{name: IconName; size?: number; strokeWidth?: number}> = ({
  name,
  size = 24,
  strokeWidth,
}) => {
  const sw = strokeWidth ?? (name === 'phone' ? 2.6 : 2.2);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === 'home' && <path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />}
      {name === 'heart' && (
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
      )}
      {name === 'cam' && (
        <>
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </>
      )}
      {name === 'shield' && <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />}
      {name === 'chat' && <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />}
      {name === 'mic' && (
        <>
          <rect x="9" y="2" width="6" height="12" rx="3" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
        </>
      )}
      {name === 'gear' && (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
        </>
      )}
      {name === 'vol' && <path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7" />}
      {name === 'prev' && <path d="M19 20L9 12l10-8zM5 4v16" />}
      {name === 'next' && <path d="M5 4l10 8-10 8zM19 4v16" />}
      {name === 'pp' && <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
      {name === 'check' && <path d="M20 6L9 17l-5-5" />}
      {name === 'moon' && <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />}
      {name === 'phone' && (
        <>
          <rect x="6" y="2" width="12" height="20" rx="3" />
          <path d="M11 18h2" />
        </>
      )}
      {name === 'bulb' && <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />}
      {name === 'list' && <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />}
      {name === 'zoom' && (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3M8 11h6M11 8v6" />
        </>
      )}
      {name === 'x' && <path d="M18 6L6 18M6 6l12 12" />}
      {name === 'stop' && <rect x="6" y="6" width="12" height="12" rx="2" />}
      {name === 'alert' && (
        <path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01" />
      )}
      {name === 'no' && (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="M15 9l-6 6M9 9l6 6" />
        </>
      )}
      {name === 'sun' && (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
      )}
      {name === 'pill' && (
        <>
          <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
          <path d="m8.5 8.5 7 7" />
        </>
      )}
      {name === 'plus' && <path d="M12 5v14M5 12h14" />}
      {name === 'bolt' && <path d="M13 2L3 14h9l-1 8 10-12h-9z" />}
      {name === 'img' && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </>
      )}
      {name === 'elder' && (
        <>
          <circle cx="12" cy="8.5" r="4" />
          <path d="M4.5 21.5c.6-4 3.5-6.2 7.5-6.2s6.9 2.200 7.5 6.2" />
          <circle cx="10.3" cy="8.7" r="1.2" />
          <circle cx="13.7" cy="8.7" r="1.2" />
          <path d="M11.5 8.7h1M8.4 7c.4-2.300 1.800-3.500 3.600-3.500s3.200 1.200 3.600 3.500" />
        </>
      )}
      {name === 'minus' && <path d="M5 12h14" />}
      {name === 'back' && <path d="M15 18l-6-6 6-6" />}
    </svg>
  );
};

export const MedicineBoxSvg: React.FC<{width: number; height: number; ariaLabel?: string}> = ({
  width,
  height,
  ariaLabel,
}) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 220 260"
    role={ariaLabel ? 'img' : undefined}
    aria-label={ariaLabel}
    aria-hidden={ariaLabel ? undefined : true}
  >
    <rect x="20" y="20" width="180" height="220" rx="14" fill="#f4f1e4" />
    <rect x="20" y="20" width="180" height="52" rx="14" fill="#2f5d50" />
    <text x="110" y="54" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff">
      PARACETAMOL
    </text>
    <text x="110" y="104" textAnchor="middle" fontSize="24" fontWeight="700" fill="#2f5d50">
      500 mg
    </text>
    <rect x="40" y="124" width="140" height="8" rx="4" fill="#c9c6b3" />
    <rect x="40" y="144" width="120" height="8" rx="4" fill="#c9c6b3" />
    <rect x="40" y="164" width="130" height="8" rx="4" fill="#c9c6b3" />
    <rect x="40" y="196" width="60" height="24" rx="12" fill="#b4eb9b" />
  </svg>
);

export const HeroSvg: React.FC<{t?: (s: string) => string}> = ({t = s => s}) => (
  <svg
    viewBox="0 0 360 240"
    role="img"
    aria-label={t('Isang apo na nagmamano sa kaniyang lola sa harap ng bahay kubo')}
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="222" cy="118" r="90" fill="#fff" opacity=".2" />
    <circle cx="222" cy="118" r="64" fill="#fff6c2" opacity=".5" />
    <g fill="#fff" opacity=".65">
      <g transform="translate(126,16) scale(.6)">
        <circle cx="10" cy="14" r="6" />
        <circle cx="22" cy="10" r="10" />
        <circle cx="34" cy="14" r="6" />
        <rect x="10" y="14" width="24" height="6" />
      </g>
      <g transform="translate(304,84) scale(.8)">
        <circle cx="10" cy="14" r="6" />
        <circle cx="22" cy="10" r="10" />
        <circle cx="34" cy="14" r="6" />
        <rect x="10" y="14" width="24" height="6" />
      </g>
      <g transform="translate(-4,100) scale(.7)">
        <circle cx="10" cy="14" r="6" />
        <circle cx="22" cy="10" r="10" />
        <circle cx="34" cy="14" r="6" />
        <rect x="10" y="14" width="24" height="6" />
      </g>
    </g>
    <g fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity=".85">
      <path d="M168 44 q4 -4 8 0 q4 -4 8 0" />
      <path d="M190 30 q3 -3 6 0 q3 -3 6 0" />
    </g>
    <path d="M0 190 Q60 172 130 186 T260 182 T360 178 L360 240 L0 240Z" fill="#bfe6c6" />
    <g>
      <line x1="41" y1="178" x2="41" y2="184" stroke="#9b7653" strokeWidth="2" />
      <line x1="59" y1="178" x2="59" y2="184" stroke="#9b7653" strokeWidth="2" />
      <rect x="38" y="165" width="24" height="13" rx="1.5" fill="#f2d9a6" />
      <rect x="47" y="169" width="6" height="9" rx="1" fill="#b98b57" />
      <path d="M31 166 L50 147 L69 166Z" fill="#d9a35b" />
    </g>
    <g>
      <path d="M84 186 Q88 170 82 154" fill="none" stroke="#9b7653" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(82,154)" fill="#5fb783">
        <path d="M0 0 Q10 -9 22 -3 Q10 -4 0 0Z" transform="rotate(-15)" />
        <path d="M0 0 Q10 -9 22 -3 Q10 -4 0 0Z" transform="rotate(30)" />
        <path d="M0 0 Q10 -9 22 -3 Q10 -4 0 0Z" transform="rotate(165)" />
        <path d="M0 0 Q10 -9 22 -3 Q10 -4 0 0Z" transform="rotate(215)" />
      </g>
    </g>
    <g>
      <path d="M338 188 Q334 174 340 162" fill="none" stroke="#9b7653" strokeWidth="2.6" strokeLinecap="round" />
      <g transform="translate(340,162) scale(.8)" fill="#5fb783">
        <path d="M0 0 Q10 -9 22 -3 Q10 -4 0 0Z" transform="rotate(-20)" />
        <path d="M0 0 Q10 -9 22 -3 Q10 -4 0 0Z" transform="rotate(25)" />
        <path d="M0 0 Q10 -9 22 -3 Q10 -4 0 0Z" transform="rotate(160)" />
        <path d="M0 0 Q10 -9 22 -3 Q10 -4 0 0Z" transform="rotate(205)" />
      </g>
    </g>
    <path d="M0 206 Q90 196 180 202 T360 198 L360 240 L0 240Z" fill="#a6dba6" />
    <g className="tw">
      <path d="M22 118 q1 -5 6 -6 q-5 -1 -6 -6 q-1 5 -6 6 q5 1 6 6z" fill="#fff6c2" />
    </g>
    <g className="tw t2">
      <path d="M176 40 q1 -5 6 -6 q-5 -1 -6 -6 q-1 5 -6 6 q5 1 6 6z" fill="#fff" />
    </g>
    <g className="tw t3">
      <path d="M332 118 q1 -5 6 -6 q-5 -1 -6 -6 q-1 5 -6 6 q5 1 6 6z" fill="#fff" />
    </g>
    <g className="tw t2">
      <path d="M300 28 q1 -4 5 -5 q-4 -1 -5 -5 q-1 4 -5 5 q4 1 5 5z" fill="#fff6c2" />
    </g>
    <ellipse cx="132" cy="204" rx="30" ry="3.5" fill="#2f6b4a" opacity=".16" />
    <ellipse cx="258" cy="207" rx="38" ry="3.5" fill="#2f6b4a" opacity=".16" />
    <rect x="119" y="150" width="11" height="47" rx="5" fill="#24506b" />
    <rect x="131" y="150" width="11" height="47" rx="5" fill="#1b3f56" />
    <ellipse cx="126" cy="200" rx="10" ry="4.5" fill="#fff" />
    <ellipse cx="145" cy="200" rx="10" ry="4.5" fill="#fff" />
    <g className="bow">
      <g transform="rotate(52 128 158)">
        <rect x="100" y="112" width="17" height="38" rx="7" fill="#ff9f5a" />
        <rect x="104" y="122" width="9" height="12" rx="3" fill="#e8843c" />
        <rect x="113" y="104" width="30" height="58" rx="14" fill="#2a7fa8" />
      </g>
      <path d="M167 131 Q188 141 206 123" fill="none" stroke="#2a7fa8" strokeWidth="8" strokeLinecap="round" />
      <circle cx="208" cy="120" r="5" fill="#e9b48a" />
      <circle cx="188" cy="111" r="16" fill="#2b2a3d" />
      <circle cx="192" cy="116" r="12.5" fill="#e9b48a" />
      <path d="M194 115 q3 3 6 0" fill="none" stroke="#4a3426" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="199" cy="121" r="2.8" fill="#f4968f" opacity=".7" />
    </g>
    <rect x="234" y="184" width="8" height="18" rx="3" fill="#f0c19a" />
    <rect x="258" y="184" width="8" height="18" rx="3" fill="#f0c19a" />
    <ellipse cx="238" cy="203" rx="9" ry="4" fill="#7a5a44" />
    <ellipse cx="262" cy="203" rx="9" ry="4" fill="#7a5a44" />
    <path d="M293 202 L293 160 Q293 151 285 153" fill="none" stroke="#8a5a3c" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M226 188 L230 132 Q231 120 247 120 L263 120 Q279 120 280 132 L284 188 Q255 195 226 188Z" fill="#ffd84d" />
    <g fill="#fff2a8">
      <circle cx="241" cy="154" r="3.2" />
      <circle cx="262" cy="148" r="3.2" />
      <circle cx="252" cy="170" r="3.2" />
      <circle cx="271" cy="172" r="3.2" />
      <circle cx="238" cy="178" r="3.2" />
    </g>
    <path d="M231 127 Q255 146 279 127 L282 139 Q255 160 228 139Z" fill="#ff9aa2" />
    <line x1="279" y1="133" x2="283" y2="156" stroke="#ffd84d" strokeWidth="13" strokeLinecap="round" />
    <circle cx="284" cy="158" r="5.5" fill="#f0c19a" />
    <rect x="249" y="108" width="12" height="18" rx="4" fill="#f0c19a" />
    <g transform="rotate(-6 255 108)">
      <circle cx="255" cy="92" r="21" fill="#f0c19a" />
      <path d="M234 90 A21 21 0 0 1 276 90 Q266 77 255 77 Q244 77 234 90Z" fill="#e4e8ee" />
      <circle cx="255" cy="66" r="10" fill="#e4e8ee" />
      <circle cx="255" cy="66" r="10" fill="none" stroke="#cdd4de" strokeWidth="2" />
      <g fill="#fff" fillOpacity=".3" stroke="#5a4030" strokeWidth="1.6">
        <circle cx="246" cy="94" r="6.5" />
        <circle cx="264" cy="94" r="6.5" />
      </g>
      <line x1="252.5" y1="93" x2="257.5" y2="93" stroke="#5a4030" strokeWidth="1.6" />
      <g fill="none" stroke="#5a4030" strokeWidth="2" strokeLinecap="round">
        <path d="M241.5 95 q4.5 4 9 0" />
        <path d="M259.5 95 q4.5 4 9 0" />
        <path d="M249 104 q6 5 12 0" />
      </g>
      <circle cx="238" cy="102" r="3.6" fill="#f4968f" opacity=".65" />
      <circle cx="272" cy="102" r="3.6" fill="#f4968f" opacity=".65" />
    </g>
    <line x1="236" y1="131" x2="222" y2="134" stroke="#ffd84d" strokeWidth="14" strokeLinecap="round" />
    <line x1="222" y1="134" x2="207" y2="111" stroke="#f0c19a" strokeWidth="9.5" strokeLinecap="round" />
    <circle cx="205" cy="108" r="7" fill="#f0c19a" />
    <g transform="translate(214,72)">
      <g className="hrt">
        <path d="M0 4 C-7 -2 -4 -8 0 -4 C4 -8 7 -2 0 4Z" fill="#ff8a8a" transform="scale(1.8)" />
      </g>
    </g>
    <g transform="translate(232,54)">
      <g className="hrt h2">
        <path d="M0 4 C-7 -2 -4 -8 0 -4 C4 -8 7 -2 0 4Z" fill="#ffb3b3" transform="scale(1.2)" />
      </g>
    </g>
    <g transform="translate(198,58)">
      <g className="hrt h3">
        <path d="M0 4 C-7 -2 -4 -8 0 -4 C4 -8 7 -2 0 4Z" fill="#ffc9c9" transform="scale(.95)" />
      </g>
    </g>
  </svg>
);

export const AppoLogoSvg: React.FC = () => (
  <svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true">
    <g className="lb2">
      <path
        d="M29.5 4 H33.5 A11.5 11.5 0 0 1 45 15.5 A11.5 11.5 0 0 1 40 25 L43 35 L33.5 27 H29.5 A11.5 11.5 0 0 1 18 15.5 A11.5 11.5 0 0 1 29.5 4Z"
        fill="#ff9aa2"
      />
      <path d="M0 4 C-7 -2 -4 -8 0 -4 C4 -8 7 -2 0 4Z" transform="translate(38,16.5) scale(1.2)" fill="#fff" />
    </g>
    <g className="lb1">
      <path
        d="M16 14 H21 A13 13 0 0 1 34 27 A13 13 0 0 1 21 40 H19 L5 46 L10 37 A13 13 0 0 1 3 27 A13 13 0 0 1 16 14Z"
        fill="#9ccdf7"
        style={{stroke: 'var(--card)', strokeWidth: 2.5, paintOrder: 'stroke'}}
      />
      <g fill="none" stroke="#17324a" strokeWidth="2" strokeLinecap="round">
        <path d="M11 25 q3 3 6 0" />
        <path d="M20 25 q3 3 6 0" />
        <path d="M14.5 31 q4 4 8 0" />
      </g>
      <circle cx="9.5" cy="30" r="2" fill="#ff9aa2" opacity=".75" />
      <circle cx="27.5" cy="30" r="2" fill="#ff9aa2" opacity=".75" />
    </g>
  </svg>
);

export const SocialDemoSvg: React.FC<{t: (s: string) => string}> = ({t}) => (
  <div
    className="sdemo"
    role="img"
    aria-label={t('Halimbawa: nagtatanong si Lola kay APPo kung paano gamitin ang Facebook')}
  >
    <div className="sdi">
      <svg width="176" height="214" viewBox="0 0 176 214" aria-hidden="true">
        <rect x="4" y="58" width="128" height="190" rx="44" fill="#d9c9f3" />
        <path d="M36 216 L40 144 Q42 124 62 124 L94 124 Q114 124 116 144 L120 216Z" fill="#ffd84d" />
        <g fill="#fff2a8">
          <circle cx="52" cy="170" r="3.4" />
          <circle cx="96" cy="164" r="3.4" />
          <circle cx="74" cy="194" r="3.4" />
        </g>
        <path d="M42 136 Q78 158 114 136 L117 150 Q78 174 39 150Z" fill="#ff9aa2" />
        <rect x="70" y="108" width="16" height="22" rx="6" fill="#f0c19a" />
        <g className="sdh">
          <circle cx="78" cy="88" r="26" fill="#f0c19a" />
          <path d="M52 86 A26 26 0 0 1 104 86 Q92 69 78 69 Q64 69 52 86Z" fill="#e4e8ee" />
          <circle cx="78" cy="58" r="12" fill="#e4e8ee" stroke="#cdd4de" strokeWidth="2" />
          <g fill="#fff" fillOpacity=".55" stroke="#5a4030" strokeWidth="1.8">
            <circle cx="67" cy="92" r="8" />
            <circle cx="89" cy="92" r="8" />
          </g>
          <line x1="75" y1="91" x2="81" y2="91" stroke="#5a4030" strokeWidth="1.8" />
          <circle cx="70" cy="94" r="2.4" fill="#3b2a20" />
          <circle cx="92" cy="94" r="2.4" fill="#3b2a20" />
          <circle cx="55" cy="101" r="4" fill="#f4968f" opacity=".65" />
          <circle cx="101" cy="101" r="4" fill="#f4968f" opacity=".65" />
          <path d="M70 106 q8 6 16 0" fill="none" stroke="#5a4030" strokeWidth="2.2" strokeLinecap="round" />
        </g>
        <g className="lola-rest-hand">
          <path d="M42 144 Q24 152 21 165" fill="none" stroke="#ffd84d" strokeWidth="20" strokeLinecap="round" />
          <path d="M39 153 Q31 160 29 170" fill="none" stroke="#e5b82e" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M22 167 Q28 180 49 180" fill="none" stroke="#f0c19a" strokeWidth="13" strokeLinecap="round" />
          <ellipse cx="53" cy="180" rx="10" ry="6.5" fill="#f0c19a" />
          <path d="M49 174.5 q5 -3 8 1" fill="none" stroke="#f0c19a" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M55 178.5 h4.5 M55 182 h4" stroke="#dca880" strokeWidth="1.4" strokeLinecap="round" />
        </g>
        <line x1="108" y1="142" x2="148" y2="152" stroke="#ffd84d" strokeWidth="22" strokeLinecap="round" />
        <line x1="146" y1="152" x2="166" y2="152" stroke="#f0c19a" strokeWidth="14" strokeLinecap="round" />
      </svg>
      <span className="slola-ask">{t('Paano mag-share?')}</span>
      <div className="sph">
        <div className="sps">
          <div className="sfh">
            <i></i>
            <u></u>
          </div>
          <div className="sfeed">
            <div className="spost">
              <div className="stp">
                <span className="sav" style={{background: '#ff9aa2'}}></span>
                <span className="sln">
                  <b></b>
                  <b></b>
                </span>
              </div>
              <div className="spic" style={{background: '#d7efe0'}}>
                <svg viewBox="0 0 80 50" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                  <circle cx="66" cy="12" r="7" fill="#ffd84d" />
                  <rect x="12" y="34" width="16" height="20" rx="8" fill="#2a7fa8" />
                  <rect x="32" y="30" width="16" height="24" rx="8" fill="#ff9aa2" />
                  <rect x="52" y="34" width="16" height="20" rx="8" fill="#ffd84d" />
                  <circle cx="20" cy="27" r="8" fill="#e9b48a" />
                  <circle cx="40" cy="22" r="9" fill="#f0c19a" />
                  <circle cx="60" cy="27" r="8" fill="#e9b48a" />
                </svg>
              </div>
              <div className="sft">
                <svg width="10" height="10" viewBox="-8 -9 16 16" aria-hidden="true">
                  <path d="M0 5 C-8 -2 -5 -8 0 -4 C5 -8 8 -2 0 5Z" fill="#ff6b7a" />
                </svg>
                <b></b>
              </div>
            </div>
            <div className="spost">
              <div className="stp">
                <span className="sav" style={{background: '#ffd84d'}}></span>
                <span className="sln">
                  <b></b>
                  <b></b>
                </span>
              </div>
              <div className="spic" style={{background: '#fddde7'}}>
                <svg viewBox="0 0 80 50" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                  <path d="M20 26 H60 Q58 44 40 44 Q22 44 20 26Z" fill="#8a5a3c" />
                  <ellipse cx="40" cy="26" rx="20" ry="4" fill="#b98b57" />
                  <g fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
                    <path d="M32 20 q-3 -5 0 -9" />
                    <path d="M42 20 q-3 -5 0 -9" />
                    <path d="M52 20 q-3 -5 0 -9" />
                  </g>
                </svg>
              </div>
              <div className="sft">
                <svg width="10" height="10" viewBox="-8 -9 16 16" aria-hidden="true">
                  <path d="M0 5 C-8 -2 -5 -8 0 -4 C5 -8 8 -2 0 5Z" fill="#ff6b7a" />
                </svg>
                <b></b>
              </div>
            </div>
            <div className="spost nav-focus">
              <div className="stp">
                <span className="sav" style={{background: '#4f9ff0'}}></span>
                <span className="sln">
                  <b></b>
                  <b></b>
                </span>
              </div>
              <div className="spic snav-card" style={{background: '#e8f3ff'}}>
                <svg width="24" height="20" viewBox="0 0 24 20" fill="none" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="16" rx="3" fill="#ffffff" stroke="#2a7fa8" strokeWidth="1.8" />
                  <circle cx="8" cy="7.5" r="1.7" fill="#ffd84d" />
                  <path d="M4 15l4.5-4.5 3.5 3.5 3-3 4.5 4" stroke="#5fb783" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="snav-btn">{t('Mag-share ng litrato')}</span>
              </div>
              <div className="sft">
                <svg width="10" height="10" viewBox="-8 -9 16 16" aria-hidden="true">
                  <path d="M0 5 C-8 -2 -5 -8 0 -4 C5 -8 8 -2 0 5Z" fill="#ff6b7a" />
                </svg>
                <b></b>
              </div>
            </div>
            <div className="spost">
              <div className="stp">
                <span className="sav" style={{background: '#8fd68a'}}></span>
                <span className="sln">
                  <b></b>
                  <b></b>
                </span>
              </div>
              <div className="spic" style={{background: '#dbeafe'}}>
                <svg viewBox="0 0 80 50" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                  <rect x="10" y="12" width="60" height="6" rx="3" fill="#9cc2f0" />
                  <rect x="10" y="24" width="48" height="6" rx="3" fill="#b8d3f5" />
                  <rect x="10" y="36" width="54" height="6" rx="3" fill="#b8d3f5" />
                </svg>
              </div>
              <div className="sft">
                <svg width="10" height="10" viewBox="-8 -9 16 16" aria-hidden="true">
                  <path d="M0 5 C-8 -2 -5 -8 0 -4 C5 -8 8 -2 0 5Z" fill="#c4ccd3" />
                </svg>
                <b></b>
              </div>
            </div>
          </div>
        </div>
      </div>
      <svg className="shand" width="24" height="46" viewBox="0 0 24 46" aria-hidden="true">
        <rect x="1" y="1" width="22" height="44" rx="11" fill="#f0c19a" />
        <g stroke="#dca880" strokeWidth="1.4" strokeLinecap="round">
          <path d="M4 14 H13" />
          <path d="M4 24 H13" />
          <path d="M4 34 H13" />
        </g>
      </svg>
      <span className="sthumb"></span>
      <svg className="shr" style={{left: 276, top: 104}} width="14" height="14" viewBox="-8 -9 16 16" aria-hidden="true">
        <path d="M0 5 C-8 -2 -5 -8 0 -4 C5 -8 8 -2 0 5Z" fill="#ff8a8a" />
      </svg>
      <svg className="shr h2" style={{left: 262, top: 122}} width="10" height="10" viewBox="-8 -9 16 16" aria-hidden="true">
        <path d="M0 5 C-8 -2 -5 -8 0 -4 C5 -8 8 -2 0 5Z" fill="#ffb3b3" />
      </svg>
      <span className="sbub">
        <svg viewBox="0 0 48 48" width="30" height="30" aria-hidden="true">
          <path
            d="M29.5 4 H33.5 A11.5 11.5 0 0 1 45 15.5 A11.5 11.5 0 0 1 40 25 L43 35 L33.5 27 H29.5 A11.5 11.5 0 0 1 18 15.5 A11.5 11.5 0 0 1 29.5 4Z"
            fill="#ff9aa2"
          />
          <path d="M0 4 C-7 -2 -4 -8 0 -4 C4 -8 7 -2 0 4Z" transform="translate(38,16.5) scale(1.2)" fill="#fff" />
          <path
            d="M16 14 H21 A13 13 0 0 1 34 27 A13 13 0 0 1 21 40 H19 L5 46 L10 37 A13 13 0 0 1 3 27 A13 13 0 0 1 16 14Z"
            fill="#9ccdf7"
            stroke="#fff"
            strokeWidth="2.5"
            paintOrder="stroke"
          />
          <g fill="none" stroke="#17324a" strokeWidth="2" strokeLinecap="round">
            <path d="M11 25 q3 3 6 0" />
            <path d="M20 25 q3 3 6 0" />
            <path d="M14.5 31 q4 4 8 0" />
          </g>
        </svg>
      </span>
    </div>
    <div className="say sdsay">
      <span>
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7" />
        </svg>
      </span>
      <b>{t('Pindutin ang Litrato, tapos piliin ang Ibahagi.')}</b>
    </div>
  </div>
);

export const MedsFolderSvg: React.FC = () => (
  <svg viewBox="0 0 200 116" width="200" height="116" aria-hidden="true">
    {/* Soft glow + ground shadow */}
    <circle cx="100" cy="58" r="46" fill="#ffffff" opacity="0.28" />
    <ellipse cx="100" cy="105" rx="60" ry="7" fill="rgba(23, 50, 74, 0.1)" />

    {/* Twinkle sparkles matching HeroSvg */}
    <path d="M36 40 q1.2 -5 6 -6 q-4.8 -1 -6 -6 q-1.2 5 -6 6 q4.8 1 6 6z" fill="#ffffff" opacity="0.9" />
    <path d="M162 34 q1 -4 5 -5 q-4 -1 -5 -5 q-1 4 -5 5 q4 1 5 5z" fill="#fff6c2" opacity="0.95" />

    {/* Medicine bottle (inspired by MedicineBoxSvg & flat vector palette) */}
    <rect x="64" y="21" width="44" height="14" rx="6" fill="#2a7fa8" />
    <rect x="70" y="24" width="6" height="8" rx="3" fill="#63b1d6" opacity="0.7" />
    <rect x="60" y="34" width="52" height="68" rx="14" fill="#ffffff" />
    <rect x="60" y="49" width="52" height="36" fill="#e8f3ff" />
    {/* Soft bottle highlight */}
    <rect x="65" y="40" width="6" height="54" rx="3" fill="#ffffff" opacity="0.8" />
    {/* Medical cross emblem */}
    <rect x="82" y="57" width="8" height="20" rx="3" fill="#2a7fa8" />
    <rect x="76" y="63" width="20" height="8" rx="3" fill="#2a7fa8" />

    {/* Two-tone capsule pill */}
    <g transform="rotate(-28 134 72)">
      <rect x="114" y="60" width="42" height="22" rx="11" fill="#ff9aa2" />
      <path d="M135 60 H145 A11 11 0 0 1 145 82 H135 Z" fill="#ffd84d" />
      <rect x="121" y="65" width="16" height="4" rx="2" fill="#ffffff" opacity="0.65" />
    </g>

    {/* Small round tablet */}
    <circle cx="144" cy="95" r="10" fill="#ffffff" />
    <rect x="138" y="94" width="12" height="2.4" rx="1.2" fill="#9ccdf7" />
  </svg>
);

export const RemFolderSvg: React.FC = () => (
  <svg viewBox="0 0 200 116" width="200" height="116" aria-hidden="true">
    {/* Soft glow + ground shadow */}
    <circle cx="98" cy="58" r="46" fill="#ffffff" opacity="0.24" />
    <ellipse cx="100" cy="105" rx="62" ry="7" fill="rgba(23, 50, 74, 0.1)" />

    {/* Reminder checklist card */}
    <rect x="54" y="24" width="76" height="80" rx="16" fill="#ffffff" />
    {/* Top clipboard clip */}
    <rect x="76" y="16" width="32" height="14" rx="7" fill="#2a7fa8" />
    <circle cx="92" cy="23" r="3" fill="#ffd84d" />

    {/* Row 1: completed */}
    <circle cx="71" cy="46" r="8" fill="#5fb783" />
    <path d="M67.5 46 l2.5 2.5 l4.5 -5" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="85" y="43" width="34" height="6" rx="3" fill="#9ccdf7" />

    {/* Row 2: completed */}
    <circle cx="71" cy="67" r="8" fill="#5fb783" />
    <path d="M67.5 67 l2.5 2.5 l4.5 -5" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="85" y="64" width="28" height="6" rx="3" fill="#b8d8f8" />

    {/* Row 3: upcoming */}
    <circle cx="71" cy="88" r="8" fill="#e8f3ff" />
    <circle cx="71" cy="88" r="3.5" fill="#2a7fa8" />
    <rect x="85" y="85" width="32" height="6" rx="3" fill="#d3e3f4" />

    {/* Cheerful reminder bell badge */}
    <g transform="translate(136, 48) rotate(12)">
      <path d="M-4 -10 q4 -4 8 0" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M-14 14 Q-14 -8 0 -8 Q14 -8 14 14 L18 20 H-18 Z" fill="#ffd84d" />
      <circle cx="0" cy="22" r="5" fill="#ff9aa2" />
      <circle cx="-5" cy="4" r="2.2" fill="#ffffff" opacity="0.7" />
    </g>

    {/* Sparkle accent */}
    <path d="M40 44 q1.2 -4.5 5.5 -5.5 q-4.3 -1 -5.5 -5.5 q-1.2 4.5 -5.5 5.5 q4.3 1 5.5 5.5z" fill="#ffffff" opacity="0.88" />
  </svg>
);

export const SleepFolderSvg: React.FC = () => (
  <svg viewBox="0 0 200 116" width="200" height="116" aria-hidden="true">
    {/* Warm moon halo matching HeroSvg */}
    <circle cx="104" cy="54" r="46" fill="#ffffff" opacity="0.22" />
    <circle cx="104" cy="54" r="32" fill="#fff6c2" opacity="0.4" />
    <ellipse cx="100" cy="105" rx="62" ry="7" fill="rgba(23, 50, 74, 0.1)" />

    {/* Twinkling 4-point stars */}
    <path d="M44 36 q1.2 -5 6 -6 q-4.8 -1 -6 -6 q-1.2 5 -6 6 q4.8 1 6 6z" fill="#fff6c2" />
    <path d="M158 46 q1 -4 5 -5 q-4 -1 -5 -5 q-1 4 -5 5 q4 1 5 5z" fill="#ffffff" />
    <circle cx="144" cy="28" r="2.6" fill="#fff6c2" />

    {/* Friendly crescent moon with peaceful APPo facial detail */}
    <path
      d="M112 22 A30 30 0 1 0 134 72 A24 24 0 1 1 112 22 Z"
      fill="#ffd84d"
    />
    {/* Soft sleeping eye & blush on the moon */}
    <path d="M84 52 q4 4 8 0" fill="none" stroke="#17324a" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="88" cy="60" r="3.4" fill="#ff9aa2" opacity="0.7" />

    {/* Cozy fluffy cloud + pillow base (matching HeroSvg clouds) */}
    <g fill="#ffffff">
      <circle cx="84" cy="84" r="15" />
      <circle cx="105" cy="78" r="19" />
      <circle cx="126" cy="85" r="14" />
      <rect x="74" y="82" width="62" height="17" rx="8.5" />
    </g>

    {/* Gentle Zzz */}
    <path d="M48 64 H60 L50 76 H62" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M65 50 H74 L66 60 H75" fill="none" stroke="#fff6c2" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SafeAvatarSvg: React.FC<{listening?: boolean}> = ({listening = false}) => (
  <svg viewBox="0 0 320 185" width="300" height="174" aria-hidden="true">
    {/* Soft sky glow matching HeroSvg */}
    <circle cx="164" cy="86" r="74" fill="#ffffff" opacity={listening ? '0.68' : '0.52'} />
    <circle cx="164" cy="86" r="52" fill="#ebf3ff" opacity="0.8" />

    {/* Fluffy clouds matching HeroSvg */}
    <g fill="#ffffff" opacity="0.82">
      <g transform="translate(26, 26) scale(.75)">
        <circle cx="10" cy="14" r="6" />
        <circle cx="22" cy="10" r="10" />
        <circle cx="34" cy="14" r="6" />
        <rect x="10" y="14" width="24" height="6" />
      </g>
      <g transform="translate(254, 34) scale(.7)">
        <circle cx="10" cy="14" r="6" />
        <circle cx="22" cy="10" r="10" />
        <circle cx="34" cy="14" r="6" />
        <rect x="10" y="14" width="24" height="6" />
      </g>
    </g>

    {/* Sparkles matching HeroSvg */}
    <path d="M46 66 q1.2 -4.5 5.5 -5.5 q-4.3 -1 -5.5 -5.5 q-1.2 4.5 -5.5 5.5 q4.3 1 5.5 5.5z" fill="#ffffff" />
    <path d="M276 74 q1 -4 4.5 -4.8 q-3.5 -.8 -4.5 -4.8 q-1 4 -4.5 4.8 q3.5 .8 4.5 4.8z" fill="#ffffff" />

    {/* Soft pastel-blue rolling mound (organic rounded edges so it never clips rectangularly) */}
    <ellipse cx="160" cy="164" rx="142" ry="19" fill="#b8dbff" />
    <ellipse cx="160" cy="168" rx="124" ry="15" fill="#9ccdf7" />

    {/* Ground shadows */}
    <ellipse cx="102" cy="166" rx="28" ry="4" fill="#1f4a63" opacity="0.16" />
    <ellipse cx="220" cy="168" rx="34" ry="4.5" fill="#1f4a63" opacity="0.16" />

    {/* === GRANDSON (KID) ON THE LEFT, WARNING GRANDMA === */}
    <g>
      {/* Legs & shoes */}
      <rect x="90" y="130" width="10" height="31" rx="4.5" fill="#24506b" />
      <rect x="103" y="130" width="10" height="31" rx="4.5" fill="#1b3f56" />
      <ellipse cx="95" cy="163" rx="9" ry="4" fill="#ffffff" />
      <ellipse cx="110" cy="163" rx="9" ry="4" fill="#ffffff" />

      {/* Orange backpack peek matching HeroSvg */}
      <rect x="77" y="96" width="14" height="30" rx="6" fill="#ff9f5a" />
      <rect x="80" y="104" width="7" height="10" rx="2.5" fill="#e8843c" />

      {/* Kid torso in APPo blue shirt */}
      <rect x="86" y="90" width="30" height="45" rx="14" fill="#2a7fa8" />

      {/* Left arm raised slightly with gentle "Hold on!" gesture */}
      <path d="M88 102 Q74 102 72 90" fill="none" stroke="#2a7fa8" strokeWidth="8" strokeLinecap="round" />
      <circle cx="71" cy="87" r="5" fill="#e9b48a" />

      {/* Right arm pointing clearly toward Lola's phone message */}
      <path d="M113 102 Q132 104 148 110" fill="none" stroke="#2a7fa8" strokeWidth="8" strokeLinecap="round" />
      <circle cx="150" cy="110" r="5" fill="#e9b48a" />

      {/* Kid neck & head facing Lola */}
      <rect x="96" y="79" width="10" height="14" rx="4" fill="#e9b48a" />
      <circle cx="103" cy="69" r="16.5" fill="#e9b48a" />
      {/* Kid hair matching HeroSvg */}
      <path d="M86 68 A17 17 0 0 1 118 61 Q110 51 98 52 Q87 54 86 68Z" fill="#2b2a3d" />
      <circle cx="94" cy="59" r="8" fill="#2b2a3d" />
      {/* Expressive concerned face looking right at Lola/phone */}
      <path d="M104 64 q3 -2.5 6 0" fill="none" stroke="#4a3426" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="108" cy="68.5" r="2" fill="#3b2a20" />
      <circle cx="115.5" cy="68.5" r="1.8" fill="#3b2a20" />
      <path d="M107 75 q4 -2.5 8 0" fill="none" stroke="#4a3426" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="102" cy="73" r="2.6" fill="#f4968f" opacity="0.65" />
    </g>

    {/* Kid's protective warning speech bubble toward Lola */}
    <g transform="translate(120, 22)">
      <path
        d="M12 0 H46 A12 12 0 0 1 58 12 V22 A12 12 0 0 1 46 34 H22 L12 43 L15 34 H12 A12 12 0 0 1 0 22 V12 A12 12 0 0 1 12 0Z"
        fill="#ffffff"
        stroke="#2a7fa8"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Shield + alert icon inside speech bubble */}
      <path d="M18 8 L26 11 V17 C26 22 22 25.5 18 27 C14 25.5 10 22 10 17 V11 Z" fill="#2a7fa8" />
      <rect x="17" y="13" width="2" height="5.5" rx="1" fill="#ffffff" />
      <circle cx="18" cy="21" r="1.2" fill="#ffffff" />
      <rect x="31" y="13" width="18" height="3.6" rx="1.8" fill="#9ccdf7" />
      <rect x="31" y="19.5" width="13" height="3.6" rx="1.8" fill="#cde4fb" />
    </g>

    {/* === GRANDMA (LOLA) ON THE RIGHT HOLDING HER PHONE === */}
    <g>
      {/* Shoes & legs */}
      <rect x="202" y="148" width="8" height="17" rx="3" fill="#f0c19a" />
      <rect x="224" y="148" width="8" height="17" rx="3" fill="#f0c19a" />
      <ellipse cx="206" cy="166" rx="9" ry="4" fill="#7a5a44" />
      <ellipse cx="228" cy="166" rx="9" ry="4" fill="#7a5a44" />

      {/* Lola's yellow dotted dress & pink shawl matching HeroSvg */}
      <path d="M194 152 L198 102 Q199 90 214 90 L226 90 Q241 90 242 102 L246 152 Q220 158 194 152Z" fill="#ffd84d" />
      <g fill="#fff2a8">
        <circle cx="208" cy="120" r="3" />
        <circle cx="228" cy="116" r="3" />
        <circle cx="218" cy="136" r="3" />
        <circle cx="235" cy="138" r="3" />
        <circle cx="204" cy="142" r="3" />
      </g>
      <path d="M199 96 Q220 113 241 96 L243 107 Q220 125 197 107Z" fill="#ff9aa2" />

      {/* Right back arm */}
      <line x1="239" y1="101" x2="245" y2="124" stroke="#ffd84d" strokeWidth="11" strokeLinecap="round" />
      <circle cx="246" cy="127" r="5" fill="#f0c19a" />

      {/* Lola's neck & head looking slightly surprised down-left at her phone */}
      <rect x="214" y="78" width="11" height="16" rx="4" fill="#f0c19a" />
      <circle cx="218" cy="64" r="20" fill="#f0c19a" />
      {/* Silver hair & top bun matching HeroSvg */}
      <path d="M198 62 A20 20 0 0 1 238 62 Q228 50 218 50 Q208 50 198 62Z" fill="#e4e8ee" />
      <circle cx="224" cy="41" r="9.5" fill="#e4e8ee" stroke="#cdd4de" strokeWidth="2" />
      {/* Round glasses */}
      <g fill="#fff" fillOpacity=".35" stroke="#5a4030" strokeWidth="1.6">
        <circle cx="207" cy="66" r="6" />
        <circle cx="223" cy="66" r="6" />
      </g>
      <line x1="213" y1="65" x2="217" y2="65" stroke="#5a4030" strokeWidth="1.6" />
      {/* Surprised / attentive eyes looking toward the phone */}
      <circle cx="206" cy="66.5" r="2" fill="#3b2a20" />
      <circle cx="222" cy="66.5" r="2" fill="#3b2a20" />
      <circle cx="214" cy="76" r="2.8" fill="#5a4030" />
      <circle cx="200" cy="73" r="3" fill="#f4968f" opacity=".65" />
      <circle cx="231" cy="73" r="3" fill="#f4968f" opacity=".65" />

      {/* Lola's front arm holding the smartphone */}
      <line x1="201" y1="100" x2="188" y2="118" stroke="#ffd84d" strokeWidth="12" strokeLinecap="round" />
      <line x1="188" y1="118" x2="177" y2="117" stroke="#f0c19a" strokeWidth="8.5" strokeLinecap="round" />

      {/* Smartphone showing suspicious text message */}
      <g transform="translate(154, 92) rotate(-8)">
        <rect x="0" y="0" width="28" height="44" rx="6" fill="#1f4a63" />
        <rect x="2.5" y="4" width="23" height="35" rx="3.5" fill="#ffffff" />
        {/* Message bubble inside Lola's phone */}
        <rect x="4.5" y="9" width="19" height="16" rx="4" fill="#ebf3ff" />
        <rect x="7" y="13" width="12" height="2.4" rx="1.2" fill="#2a7fa8" />
        <rect x="7" y="17.5" width="14" height="2.4" rx="1.2" fill="#9ccdf7" />
        {/* Tiny alert dot above phone message */}
        <circle cx="20" cy="8" r="5" fill="#ff8a8a" stroke="#ffffff" strokeWidth="1.5" />
        <rect x="19.3" y="5.5" width="1.4" height="3.2" rx="0.7" fill="#ffffff" />
        <circle cx="20" cy="10" r="0.8" fill="#ffffff" />
      </g>
      <circle cx="179" cy="117" r="5" fill="#f0c19a" />
    </g>
  </svg>
);




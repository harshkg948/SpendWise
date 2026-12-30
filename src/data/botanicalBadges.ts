import type { Category } from "../types/expense";

export const STARTER_BADGE_SVGS: Record<Category, string> = {
  Food: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <g id="layer-backdrop" data-layer-name="Backdrop Circle">
    <circle cx="120" cy="120" r="106" fill="#E6F2EC" stroke="#C6D9CF" stroke-width="2" />
    <circle cx="120" cy="120" r="92" fill="#F7FAF8" stroke="none" />
  </g>
  <g id="layer-wreath" data-layer-name="Botanical Wreath">
    <path d="M56 142 C42 112 48 76 74 56" fill="none" stroke="#3A7D68" stroke-width="2.5" stroke-linecap="round" />
    <path d="M54 114 C44 106 42 94 52 88 C58 96 58 106 54 114 Z" fill="#8AB0A0" />
    <path d="M62 82 C54 72 56 58 68 56 C72 66 70 76 62 82 Z" fill="#5C917D" />
    <path d="M184 142 C198 112 192 76 166 56" fill="none" stroke="#3A7D68" stroke-width="2.5" stroke-linecap="round" />
    <path d="M186 114 C196 106 198 94 188 88 C182 96 182 106 186 114 Z" fill="#8AB0A0" />
    <path d="M178 82 C186 72 184 58 172 56 C168 66 170 76 178 82 Z" fill="#5C917D" />
  </g>
  <g id="layer-emblem" data-layer-name="Tea Cup Emblem">
    <path d="M84 108 H152 V136 C152 152 138 162 118 162 C98 162 84 152 84 136 Z" fill="#1B5E43" />
    <path d="M152 116 H162 C170 116 174 122 174 129 C174 136 168 142 160 142 H152" fill="none" stroke="#1B5E43" stroke-width="5" stroke-linecap="round" />
    <path d="M74 166 H164" fill="none" stroke="#1B5E43" stroke-width="4" stroke-linecap="round" />
  </g>
  <g id="layer-accents" data-layer-name="Steam &amp; Leaf">
    <path d="M104 96 C100 88 108 82 104 74" fill="none" stroke="#5C917D" stroke-width="3" stroke-linecap="round" />
    <path d="M120 96 C116 86 124 80 120 70" fill="none" stroke="#3A7D68" stroke-width="3" stroke-linecap="round" />
    <path d="M136 96 C132 88 140 82 136 74" fill="none" stroke="#5C917D" stroke-width="3" stroke-linecap="round" />
    <path d="M118 134 C118 122 130 116 138 120 C138 130 128 138 118 134 Z" fill="#E6F2EC" />
  </g>
  <g id="layer-label" data-layer-name="Badge Label">
    <text x="120" y="192" text-anchor="middle" fill="#1B5E43" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="600" letter-spacing="1.4">FOOD</text>
  </g>
</svg>`,

  Travel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <g id="layer-backdrop" data-layer-name="Backdrop Circle">
    <circle cx="120" cy="120" r="106" fill="#E8F3EF" stroke="#C6D9CF" stroke-width="2" />
    <circle cx="120" cy="120" r="92" fill="#F7FAF8" stroke="none" />
  </g>
  <g id="layer-ring" data-layer-name="Compass Ring">
    <circle cx="120" cy="116" r="56" fill="none" stroke="#8AB0A0" stroke-width="2" stroke-dasharray="6 6" />
    <path d="M120 52 V64 M120 168 V180 M56 116 H68 M172 116 H184" fill="none" stroke="#3A7D68" stroke-width="2.5" stroke-linecap="round" />
  </g>
  <g id="layer-emblem" data-layer-name="Compass Needle">
    <polygon points="120,66 134,116 120,108 106,116" fill="#1B5E43" />
    <polygon points="120,166 134,116 120,124 106,116" fill="#8AB0A0" />
    <circle cx="120" cy="116" r="7" fill="#F7FAF8" stroke="#1B5E43" stroke-width="3" />
  </g>
  <g id="layer-accents" data-layer-name="Side Leaves">
    <path d="M58 158 C56 144 68 136 78 144 C72 154 66 160 58 158 Z" fill="#5C917D" />
    <path d="M182 158 C184 144 172 136 162 144 C168 154 174 160 182 158 Z" fill="#5C917D" />
  </g>
  <g id="layer-label" data-layer-name="Badge Label">
    <text x="120" y="196" text-anchor="middle" fill="#265949" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="600" letter-spacing="1.4">TRAVEL</text>
  </g>
</svg>`,

  Bills: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <g id="layer-backdrop" data-layer-name="Backdrop Circle">
    <circle cx="120" cy="120" r="106" fill="#EDF4F1" stroke="#C6D9CF" stroke-width="2" />
    <circle cx="120" cy="120" r="92" fill="#F7FAF8" stroke="none" />
  </g>
  <g id="layer-leaves" data-layer-name="Sprout Framing">
    <path d="M68 150 C52 132 52 104 68 86" fill="none" stroke="#8AB0A0" stroke-width="2.5" stroke-linecap="round" />
    <path d="M172 150 C188 132 188 104 172 86" fill="none" stroke="#8AB0A0" stroke-width="2.5" stroke-linecap="round" />
    <path d="M58 118 C48 112 46 100 56 96 C62 102 62 110 58 118 Z" fill="#5C917D" />
    <path d="M182 118 C192 112 194 100 184 96 C178 102 178 110 182 118 Z" fill="#5C917D" />
  </g>
  <g id="layer-emblem" data-layer-name="Receipt Card">
    <path d="M88 68 H152 V158 L142 150 L131 158 L120 150 L109 158 L98 150 L88 158 Z" fill="#1B5E43" />
    <line x1="102" y1="90" x2="138" y2="90" stroke="#E6F2EC" stroke-width="4" stroke-linecap="round" />
    <line x1="102" y1="108" x2="138" y2="108" stroke="#E6F2EC" stroke-width="4" stroke-linecap="round" />
    <line x1="102" y1="126" x2="124" y2="126" stroke="#8AB0A0" stroke-width="4" stroke-linecap="round" />
  </g>
  <g id="layer-accents" data-layer-name="Rupee Dot">
    <circle cx="136" cy="126" r="6" fill="#E6F2EC" />
  </g>
  <g id="layer-label" data-layer-name="Badge Label">
    <text x="120" y="194" text-anchor="middle" fill="#376051" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="600" letter-spacing="1.4">BILLS</text>
  </g>
</svg>`,

  Shopping: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <g id="layer-backdrop" data-layer-name="Backdrop Circle">
    <circle cx="120" cy="120" r="106" fill="#F0F5F2" stroke="#C6D9CF" stroke-width="2" />
    <circle cx="120" cy="120" r="92" fill="#F7FAF8" stroke="none" />
  </g>
  <g id="layer-stem" data-layer-name="Botanical Arc">
    <path d="M62 156 Q120 176 178 156" fill="none" stroke="#8AB0A0" stroke-width="2.5" stroke-linecap="round" />
    <path d="M72 72 C84 60 100 60 104 72 C92 78 80 78 72 72 Z" fill="#8AB0A0" />
    <path d="M168 72 C156 60 140 60 136 72 C148 78 160 78 168 72 Z" fill="#8AB0A0" />
  </g>
  <g id="layer-emblem" data-layer-name="Tote Bag">
    <path d="M98 96 C98 76 142 76 142 96" fill="none" stroke="#1B5E43" stroke-width="5" stroke-linecap="round" />
    <rect x="80" y="94" width="80" height="66" rx="10" fill="#1B5E43" />
    <path d="M108 134 C108 120 124 114 132 120 C132 132 118 140 108 134 Z" fill="#E6F2EC" />
  </g>
  <g id="layer-accents" data-layer-name="Leaf Vein">
    <path d="M110 133 L128 122" fill="none" stroke="#1B5E43" stroke-width="2" stroke-linecap="round" />
  </g>
  <g id="layer-label" data-layer-name="Badge Label">
    <text x="120" y="196" text-anchor="middle" fill="#436355" font-family="Plus Jakarta Sans, sans-serif" font-size="15" font-weight="600" letter-spacing="1.2">SHOPPING</text>
  </g>
</svg>`,

  Education: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <g id="layer-backdrop" data-layer-name="Backdrop Circle">
    <circle cx="120" cy="120" r="106" fill="#E9F0ED" stroke="#C6D9CF" stroke-width="2" />
    <circle cx="120" cy="120" r="92" fill="#F7FAF8" stroke="none" />
  </g>
  <g id="layer-wreath" data-layer-name="Laurel Branches">
    <path d="M62 152 C48 126 52 94 74 72" fill="none" stroke="#5C917D" stroke-width="2.5" stroke-linecap="round" />
    <path d="M178 152 C192 126 188 94 166 72" fill="none" stroke="#5C917D" stroke-width="2.5" stroke-linecap="round" />
    <circle cx="64" cy="96" r="4" fill="#8AB0A0" />
    <circle cx="176" cy="96" r="4" fill="#8AB0A0" />
  </g>
  <g id="layer-emblem" data-layer-name="Open Book">
    <path d="M120 92 C104 80 86 80 74 88 V148 C86 140 104 140 120 152 Z" fill="#1B5E43" />
    <path d="M120 92 C136 80 154 80 166 88 V148 C154 140 136 140 120 152 Z" fill="#3A7D68" />
    <line x1="120" y1="92" x2="120" y2="152" stroke="#F7FAF8" stroke-width="3" />
  </g>
  <g id="layer-accents" data-layer-name="Sprout Bookmark">
    <path d="M120 84 V64" fill="none" stroke="#1B5E43" stroke-width="2.5" stroke-linecap="round" />
    <path d="M120 68 C112 60 104 64 106 72 C112 76 118 72 120 68 Z" fill="#5C917D" />
    <path d="M120 68 C128 60 136 64 134 72 C128 76 122 72 120 68 Z" fill="#1B5E43" />
  </g>
  <g id="layer-label" data-layer-name="Badge Label">
    <text x="120" y="194" text-anchor="middle" fill="#2E473E" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="600" letter-spacing="1.2">EDUCATION</text>
  </g>
</svg>`,

  Other: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <g id="layer-backdrop" data-layer-name="Backdrop Circle">
    <circle cx="120" cy="120" r="106" fill="#F3F6F4" stroke="#C6D9CF" stroke-width="2" />
    <circle cx="120" cy="120" r="92" fill="#FFFFFF" stroke="none" />
  </g>
  <g id="layer-halo" data-layer-name="Halo Ring">
    <circle cx="120" cy="116" r="52" fill="none" stroke="#B5C9BF" stroke-width="2" />
  </g>
  <g id="layer-emblem" data-layer-name="Botanical Leaf">
    <path d="M120 158 C84 146 80 100 120 66 C160 100 156 146 120 158 Z" fill="#4D6F63" />
    <path d="M120 158 V76" fill="none" stroke="#E6F2EC" stroke-width="3" stroke-linecap="round" />
    <path d="M120 126 L102 112 M120 112 L138 98 M120 138 L136 128" fill="none" stroke="#E6F2EC" stroke-width="2.5" stroke-linecap="round" />
  </g>
  <g id="layer-accents" data-layer-name="Floating Seeds">
    <circle cx="80" cy="84" r="4" fill="#8AB0A0" />
    <circle cx="160" cy="144" r="4" fill="#8AB0A0" />
  </g>
  <g id="layer-label" data-layer-name="Badge Label">
    <text x="120" y="194" text-anchor="middle" fill="#4B6157" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="600" letter-spacing="1.4">OTHER</text>
  </g>
</svg>`,
};

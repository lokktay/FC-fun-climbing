'use strict';
// Mises en scène animées des bêtises (écran de mission) : le lutin en train de faire
// sa bêtise, avec des objets qui volent. Animations CSS dans css/noel.css (.noel-scene).

const NOEL_PROP_COLORS = ['#2563EB', '#E3262E', '#12A150', '#F59E0B', '#8B5CF6', '#EC4899'];

function noelShoeSvg(color) {
    return `<svg viewBox="0 0 40 24" aria-hidden="true"><path d="M2 16Q2 8 10 8H20Q24 2 30 4L34 10Q40 12 38 18L36 22H4Q2 22 2 16Z" fill="${color}"/><path d="M3 19H37L36 22H4Z" fill="#1B1B1B" opacity=".55"/><path d="M14 9l2 4M19 8l2 4" stroke="#fff" stroke-width="1.6"/></svg>`;
}

function noelHoldSvg(color) {
    return `<svg viewBox="0 0 30 26" aria-hidden="true"><path d="M4 14Q2 4 12 3Q22 0 27 8Q30 18 22 23Q10 27 4 14Z" fill="${color}"/><circle cx="15" cy="13" r="3.2" fill="#000" opacity=".35"/><ellipse cx="10" cy="9" rx="3" ry="2" fill="#fff" opacity=".35"/></svg>`;
}

function noelSnowballSvg() {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#fff" stroke="#CFE3EE" stroke-width="1.5"/><path d="M5 15a8 8 0 0 0 12 3" stroke="#CFE3EE" stroke-width="2" fill="none"/></svg>`;
}

function noelStarSvg() {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3 6.5 7 .8-5.2 4.8 1.4 7L12 17l-6.2 3.6 1.4-7L2 8.8 9 8z" fill="#FFC93C" stroke="#E0A800" stroke-width="1"/></svg>`;
}

function noelPuffSvg() {
    return `<svg viewBox="0 0 40 26" aria-hidden="true"><g fill="#fff"><circle cx="12" cy="15" r="9"/><circle cx="22" cy="10" r="10"/><circle cx="30" cy="16" r="8"/></g></svg>`;
}

function noelSackSvg() {
    return `<svg viewBox="0 0 60 50" aria-hidden="true"><path d="M8 46Q0 30 12 18Q20 10 34 12L52 6L48 18Q60 30 52 44Q30 54 8 46Z" fill="#B57F4B"/><path d="M34 12L52 6L48 18Z" fill="#8B5A2B"/><path d="M44 16q8 6 14 4" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`;
}

// Un objet qui vole : point de départ (x0 en %, y0 en px depuis le bas),
// déplacement horizontal dx, sommet de la courbe peak, arrivée land, rotation rot.
function noelProp(svg, { x0, y0, dx, peak, land, rot = 0, delay = 0, size = 34, kind = 'toss', duration = 2.4 }) {
    return `<span class="noel-prop noel-prop--${kind}" style="left:${x0}%;bottom:${y0}px;width:${size}px;--dx:${dx}px;--peak:${peak}px;--land:${land}px;--rot:${rot}deg;animation-delay:${delay}s;animation-duration:${duration}s">${svg}</span>`;
}

const NOEL_SCENES = {
    chaussons: () => ({
        lutin: 'pepin',
        mood: 'throw',
        props: NOEL_PROP_COLORS.map((color, index) => noelProp(noelShoeSvg(color), {
            x0: 44, y0: 90, dx: [-130, 120, -70, 150, -150, 80][index], peak: -[110, 130, 150, 100, 90, 140][index],
            land: 70, rot: [-300, 280, -200, 340, -260, 220][index], delay: index * 0.4, size: 40
        })).join('')
    }),
    prises: () => ({
        lutin: 'pepin',
        mood: 'juggle',
        props: NOEL_PROP_COLORS.slice(0, 5).map((color, index) => noelProp(noelHoldSvg(color), {
            x0: 45, y0: 100, dx: index % 2 ? 40 : -40, peak: -120, land: 0, rot: 360, delay: index * 0.32,
            size: 30, kind: 'juggle', duration: 1.6
        })).join('') + [0, 1, 2].map(index => `<span class="noel-prop-static" style="left:${[14, 74, 82][index]}%;bottom:${[6, 10, 2][index]}px;width:28px">${noelHoldSvg(NOEL_PROP_COLORS[index + 2])}</span>`).join('')
    }),
    corde: () => ({
        lutin: 'grelot',
        mood: 'wobble',
        floor: `<svg class="noel-scene-floor" viewBox="0 0 300 40" aria-hidden="true"><path d="M8 26C40 4 60 40 96 22S150 6 176 26 230 38 292 14" stroke="#2563EB" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M8 26C40 4 60 40 96 22S150 6 176 26 230 38 292 14" stroke="#93C5FD" stroke-width="2" stroke-dasharray="6 8" fill="none"/></svg>`,
        props: [0, 1, 2].map(index => `<span class="noel-prop-orbit" style="animation-delay:${-index * 0.4}s">${noelStarSvg()}</span>`).join('')
    }),
    riviere: () => ({
        lutin: 'grelot',
        mood: 'oops',
        floor: `<span class="noel-prop-static" style="left:58%;bottom:4px;width:62px">${noelSackSvg()}</span>`,
        props: [0, 1, 2, 3, 4, 5].map(index => noelProp(noelPuffSvg(), {
            x0: 68, y0: 20, dx: [60, 110, -150, 150, 30, -90][index], peak: -[40, 60, 50, 30, 70, 45][index],
            land: 0, rot: 0, delay: index * 0.35, size: 40, duration: 2.1
        })).join('')
    }),
    boules: () => ({
        lutin: 'paillette',
        mood: 'throw',
        props: [0, 1, 2, 3, 4].map(index => noelProp(noelSnowballSvg(), {
            x0: 55, y0: 110, dx: [170, -170, 140, -130, 190][index], peak: -[60, 80, 100, 50, 90][index],
            land: 40, rot: 180, delay: index * 0.45, size: 26, duration: 1.8
        })).join('')
    }),
    parcours: () => ({
        lutin: 'tous',
        mood: 'hop',
        floor: `<svg class="noel-scene-floor" viewBox="0 0 300 40" aria-hidden="true"><ellipse cx="50" cy="28" rx="34" ry="8" fill="none" stroke="#E3262E" stroke-width="5"/><ellipse cx="150" cy="28" rx="34" ry="8" fill="none" stroke="#FFC93C" stroke-width="5"/><ellipse cx="250" cy="28" rx="34" ry="8" fill="none" stroke="#12A150" stroke-width="5"/></svg>`,
        props: ''
    }),
    etoiles: () => ({
        lutin: 'paillette',
        mood: 'throw',
        floor: `<span class="noel-prop-static" style="left:2%;bottom:0;width:70px">${xmasTreeSvg()}</span>`,
        props: [0, 1, 2, 3, 4].map(index => noelProp(noelStarSvg(), {
            x0: 16, y0: 90, dx: [190, 210, 170, 230, 200][index], peak: -[110, 140, 90, 120, 150][index],
            land: -[60, 90, 40, 70, 110][index], rot: 360, delay: index * 0.45, size: 30, duration: 2.2
        })).join('')
    })
};

function noelSceneHtml(chapter) {
    const build = NOEL_SCENES[chapter.id];
    if (!build) return `<div class="noel-art-wrap">${noelLutinArt(chapter.lutin, 'noel-lutin')}</div>`;
    const scene = build();
    const lutinHtml = scene.lutin === 'tous'
        ? `<div class="noel-scene-trio">${['pepin', 'grelot', 'paillette'].map((id, index) => noelLutinSvg(id, `noel-scene-lutin noel-mood-hop`).replace('<svg ', `<svg style="animation-delay:${-index * 0.25}s" `)).join('')}</div>`
        : noelLutinSvg(scene.lutin, `noel-scene-lutin noel-mood-${scene.mood}`);
    return `
        <div class="noel-scene" aria-hidden="true">
            <div class="noel-scene-ground"></div>
            ${scene.floor || ''}
            ${lutinHtml}
            ${scene.props}
        </div>`;
}

// On hold: photographs of Rozelle's own work, taken off the site until there are better ones.
// Nothing in this folder is built. To bring it back:
//   1. Put the new photographs in src/assets/img/ and update the file names, sizes and descriptions below.
//   2. Add `page` to the list in build.mjs, and ['Our work', '/work/'] to NAV in src/lib.mjs.
//   3. Paste `homeSection`, `badgeSection` and `towelSection` into home.mjs and services.mjs.
const work = (file, w, h, alt, cap, max) => `<figure><img src="/assets/img/${file}.webp" width="${w}" height="${h}" alt="${alt}" style="--max:${max}"><figcaption>${cap}</figcaption></figure>`;

export const page = {
  path: '/work/', title: 'Our Embroidery Work: Badges, Towels and Cushions | Rozelle', desc: 'Samples of embroidery by Rozelle in Centurion: a riding club badge, Afrikaans baby towels and a satin cushion.',
  trail: [['Our work', '/work/']],
  body: `<div class="wrap top plain"><div><h1>Work from our machines</h1><p class="lead">These pieces were embroidered by Rozelle. Photographs elsewhere on this site show the kinds of garments and equipment we work with.</p></div></div>
<div class="wrap" style="padding-bottom:var(--section)"><div class="work" style="gap:4rem 3rem;grid-template-columns:repeat(auto-fit,minmax(16rem,1fr))">
${work('work-badge', 378, 445, 'Shield badge for the Thundering Twins riding club with a gold eagle and orange border', 'Riding club badge. Filled eagle, lettering on a curve and a stitched border.', '22rem')}
${work('work-cushion', 378, 378, 'Satin cushion embroidered with a bicycle carrying a basket of flowers', 'Satin cushion. Bicycle spokes in single lines of thread.', '22rem')}
${work('work-towels', 571, 385, 'Four baby towels with a bee, flowers, a nappy pin and a pram', 'A set of four baby towels, lettered in Afrikaans and English.', '26rem')}
${work('work-bee', 246, 246, 'Bee with the words My spoeg doek on a white towel', '“My spoeg doek” in close-up.', '15rem')}
${work('work-girl', 246, 246, 'Flowers and a nappy pin with the words It’s a girl', '“It’s a girl”, with the text set around the pin.', '15rem')}
${work('work-duck', 339, 179, 'Towel with a mallard taking off from reeds, gift wrapped with soap', 'Gift towel with a mallard in flight.', '21rem')}
</div><p class="soft" style="margin-top:3.5rem">These are samples of work done only. Badges and logos are not for re-sale.</p></div>`,
};

export const homeSection = `<section class="band"><div class="wrap">
  <div class="split"><h2>From our own machines</h2><div class="stack"><p class="lead">Baby towels, a satin cushion and a riding club badge, all embroidered by Rozelle.</p><a class="more" href="/work/">See our work</a></div></div>
  <div class="work">
    <figure><img src="/assets/img/work-badge.webp" width="378" height="445" style="--max:12.5rem" alt="Shield badge for the Thundering Twins riding club with a gold eagle" loading="lazy"><figcaption>Club badge with a stitched orange border</figcaption></figure>
    <figure><img src="/assets/img/work-cushion.webp" width="378" height="378" alt="Satin cushion with an embroidered bicycle and flower basket" loading="lazy"><figcaption>Satin cushion with a bicycle and flowers</figcaption></figure>
    <figure><img src="/assets/img/work-bee.webp" width="246" height="246" alt="White towel embroidered with a bee and the words My spoeg doek" loading="lazy"><figcaption>Baby towel, lettered in Afrikaans</figcaption></figure>
    <figure><img src="/assets/img/work-girl.webp" width="246" height="246" alt="Towel embroidered with flowers, a nappy pin and the words It's a girl" loading="lazy"><figcaption>Baby towel with flowers and a nappy pin</figcaption></figure>
  </div>
</div></section>`;

export const badgeSection = `<section class="wrap text"><h2>One of ours</h2><div><figure class="work" style="margin:0"><div><img src="/assets/img/work-badge.webp" width="378" height="445" alt="Shield-shaped badge with a gold eagle on black and an orange border" loading="lazy" style="--max:16rem"><figcaption>A shield badge for a riding club, with a filled eagle and a stitched border. Badges and logos in our gallery are samples of work done and are not for re-sale.</figcaption></div></figure></div></section>`;

export const towelSection = `<section class="wrap text"><h2>Made for small people</h2><div><p>Burp cloths and baby towels are some of our favourite pieces. These carry lines like “My spoeg doek” and “It’s a girl”.</p><figure><img src="/assets/img/work-towels.webp" width="571" height="385" alt="Four white baby towels embroidered with a bee, flowers and a pram" loading="lazy"></figure></div></section>`;

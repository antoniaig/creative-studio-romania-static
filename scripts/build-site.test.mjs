import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("builds a self-contained static site with every current route", async () => {
    const build = spawnSync(process.execPath, ["scripts/build-site.mjs"], {
        cwd: projectRoot,
        encoding: "utf8"
    });
    assert.equal(build.status, 0, build.stderr || build.stdout);

    const expectedPages = [
        "index.html",
        "photography/index.html",
        "creations/index.html",
        "photography/weddings/index.html",
        "photography/portraits/index.html",
        "photography/family/index.html",
        "photography/events-films/index.html",
        "photography/craciun/index.html",
        "creations/shop-my-closet/index.html",
        "creations/home-living/index.html",
        "creations/seasonal-atelier/index.html",
        "creations/handmade-accessories/index.html",
        "search/index.html",
        "programari/index.html",
        "about/index.html",
        "contact/index.html",
        "closet/index.html",
        "404.html",
        "css/studio.css",
        "css/booking.css",
        "js/app.js",
        "js/booking.js",
        "images/brand/home/lion.jpg",
        "images/brand/home/christmas-pexels.jpg",
        "images/brand/home/wind-veil.svg",
        "videos/studio-story.mp4"
    ];

    for (const relativePath of expectedPages) {
        await assert.doesNotReject(readFile(path.join(projectRoot, "dist", relativePath)));
        if (relativePath.endsWith(".html")) {
            const html = await readFile(path.join(projectRoot, "dist", relativePath), "utf8");
            assert.match(html, /<html lang="ro">/, relativePath);
        }
    }

    const home = await readFile(path.join(projectRoot, "dist/index.html"), "utf8");
    assert.match(home, /<title>Zvon Studio<\/title>/);
    assert.equal((home.match(/aria-label="Zvon Studio - pagina principală"/g) ?? []).length, 2);
    assert.equal((home.match(/class="brand-name">ZVON<small>STUDIO<\/small>/g) ?? []).length, 2);
    assert.match(home, /<\/a>\s*<p class="brand-tagline eyebrow">UN STUDIO CREATIV INDEPENDENT · ROMÂNIA<\/p>/);
    assert.match(home, /<p class="eyebrow">UN STUDIO CREATIV INDEPENDENT · ROMÂNIA<\/p>\s*<h1 id="hero-title"><em>ARTĂ\.<\/em><br\/>EMOȚIE\.<br\/><em>AMINTIRI\.<\/em><\/h1>/);
    assert.match(home, /© \d{4} ZVON STUDIO/);
    assert.match(home, /class="footer-location">ROMÂNIA<\/span>/);
    assert.match(home, /<a class="footer-credit" href="https:\/\/www\.instagram\.com\/atryva\.studio\/" target="_blank" rel="noopener noreferrer" aria-label="Made with love by ATRYVA Digital Creative Studio\. Visit Instagram">[\s\S]*?MADE WITH ❤️ BY[\s\S]*?ATRYVA<small>DIGITAL CREATIVE STUDIO<\/small>[\s\S]*?<\/a>/);
    assert.match(home, /href="\.\/contact\/">CONTACTEAZĂ-NE<\/a>\s*<a class="footer-credit"/);
    assert.doesNotMatch(home, /footer-newsletter__link/);
    assert.doesNotMatch(home, /AVAILABLE WORLDWIDE/);
    assert.match(home, /aria-label="Secțiunile paginii principale"/);
    assert.match(home, /<dialog[^>]+id="video-dialog"[^>]+>[\s\S]*?<video[^>]+src="\.\/videos\/christmas-reel-1\.mp4"/);
    assert.match(home, /class="home-veil" aria-hidden="true"/);
    assert.match(home, /class="hero-watch__play" aria-hidden="true"><svg class="play-icon"/);
    const heroPreview = home.match(/<div class="hero-preview" lang="ro"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? "";
    assert.match(heroPreview, /<img class="hero-preview__poster" src="\.\/images\/brand\/photography\/christmas\/reels\/christmas-reel-1\.jpg" alt="" aria-hidden="true"\/>/);
    assert.match(heroPreview, /<video class="hero-preview__film" muted loop playsinline preload="auto" poster="\.\/images\/brand\/photography\/christmas\/reels\/christmas-reel-1\.jpg" src="\.\/videos\/christmas-reel-1\.mp4"[^>]*>/);
    assert.match(heroPreview, /2025[\s\S]*?Crăciun 2026/);
    assert.match(heroPreview, /href="\.\/photography\/craciun\/">VEZI CATALOGUL/);
    assert.match(home, /<a class="hero-seasonal" href="\.\/programari\/">[\s\S]*?Ședință foto de Crăciun[\s\S]*?REZERVĂ ACUM/);
    assert.match(home, /class="hero-seasonal__label">Atelierul lui Moș Crăciun<\/span>/);
    assert.match(home, /PHOTO BY M · Atelierul lui Moș Crăciun/);
    assert.doesNotMatch(home, /O POVESTE DE IARNĂ/);
    assert.match(home, /href="\.\/photography\/craciun\/"/);
    assert.match(home, /src="\.\/images\/brand\/photography\/christmas\/christmas-160\.jpg"/);
    assert.match(home, /class="circle-arrow" aria-hidden="true"><svg class="arrow-icon"/);
    assert.match(home, /class="world-panel world-panel--creations"[\s\S]*?class="coming-soon coming-soon--panel">În curând<\/span>/);
    assert.doesNotMatch(home, /gabriela-watermark\.png/);
    assert.match(home, /href="\.\/css\/studio\.css\?v=[a-f0-9]{12}"/);
    assert.match(home, /rel="preload" as="image" href="\.\/images\/brand\/home\/lion\.jpg" fetchpriority="high"/);
    assert.match(home, /VEZI TOATE POVEȘTILE <span class="text-link__icon"><svg class="arrow-icon"/);
    const carousel = home.match(/<div class="chapter-carousel__track"[\s\S]*?<\/div>\s*<div class="chapter-carousel__controls">/)?.[0] ?? "";
    for (const slug of ["weddings", "portraits", "events-films", "craciun", "paste", "produse", "couple", "diverse-tematici"]) {
        assert.ok(carousel.includes(`href="./photography/${slug}/"`), slug);
    }
    assert.doesNotMatch(home, /photography\/family\/|WEDDINGS · PORTRAITS · FAMILY/);
    assert.match(home, /data-chapter-scroll="-1"[\s\S]*?data-chapter-scroll="1"/);
    assert.match(home, /VEZI TOATE COLECȚIILE <span class="text-link__icon"><svg class="arrow-icon"/);
    assert.match(home, /class="coming-soon-heading"><span class="coming-soon">În curând<\/span><\/div>\s*<div class="chapter-grid">/);

    const collections = await readFile(path.join(projectRoot, "dist/creations/index.html"), "utf8");
    assert.match(collections, /class="coming-soon-heading"><span class="coming-soon">În curând<\/span><\/div>\s*<div class="listing-grid">/);
    for (const slug of ["shop-my-closet", "home-living", "seasonal-atelier", "handmade-accessories"]) {
        const collection = await readFile(path.join(projectRoot, "dist", "creations", slug, "index.html"), "utf8");
        assert.match(collection, /class="coming-soon coming-soon--detail">În curând<\/p>\s*<h1>/);
    }

    const search = await readFile(path.join(projectRoot, "dist/search/index.html"), "utf8");
    assert.match(search, /data-search-results/);
    assert.match(search, /window\.STUDIO_ITEMS=/);

    const app = await readFile(path.join(projectRoot, "dist/js/app.js"), "utf8");
    assert.match(app, /class="arrow-icon" viewBox="0 0 24 24"/);

    const photography = await readFile(path.join(projectRoot, "dist/photography/index.html"), "utf8");
    for (const [slug, title] of [["weddings", "Nuntă"], ["portraits", "Portret"], ["events-films", "Scurtmetraje"], ["craciun", "Atelierul lui Moș Crăciun"], ["paste", "Paști 2025"], ["produse", "Produs"], ["couple", "Cuplu"], ["diverse-tematici", "Diverse tematici"]]) {
        assert.match(photography, new RegExp(`href="\\.\\./photography/${slug}/"[\\s\\S]*?class="listing-tile__title">${title}</span>`));
    }
    assert.match(photography, /class="listing-tile__arrow" aria-hidden="true"><svg class="arrow-icon"/);
    assert.match(photography, /<a class="listing-tile" href="\.\.\/photography\/craciun\/">[\s\S]*?src="\.\.\/images\/brand\/photography\/christmas\/christmas-160\.jpg"[\s\S]*?class="listing-tile__title">Atelierul lui Moș Crăciun<\/span>/);
    assert.doesNotMatch(photography, /class="coming-soon/);
    assert.doesNotMatch(photography, /photography\/family\//);
    for (const cover of ["weddings-gallery/weddings-2026-48.jpg", "portraits-gallery/portraits-2026-29.jpg", "produse-gallery/produse-2026-08.jpg", "events-films-cover.jpg"]) {
        assert.ok(photography.includes(`src="../images/brand/photography/${cover}"`), cover);
    }

    const galleries = JSON.parse(await readFile(path.join(projectRoot, "scripts/photo-galleries.json"), "utf8"));
    for (const [slug, count] of [["weddings", 128], ["portraits", 35], ["produse", 29], ["diverse-tematici", 23]]) {
        const page = await readFile(path.join(projectRoot, "dist", "photography", slug, "index.html"), "utf8");
        const photos = [...page.matchAll(new RegExp(`src="../../images/brand/photography/${slug}-gallery/drive-[\\w-]+\\.jpg"[^>]*width="\\d+" height="\\d+"`, "g"))];
        assert.equal(galleries[slug].length, count, slug);
        assert.equal(photos.length, count, slug);
        for (const { photo: name } of galleries[slug]) {
            assert.ok(page.includes(`src="../../images/brand/photography/${slug}-gallery/${name}"`), name);
            await assert.doesNotReject(readFile(path.join(projectRoot, "dist/images/brand/photography", `${slug}-gallery`, name)));
        }
    }
    const weddings = await readFile(path.join(projectRoot, "dist/photography/weddings/index.html"), "utf8");
    for (const slug of ["weddings", "portraits", "events-films"]) {
        const category = await readFile(path.join(projectRoot, "dist", "photography", slug, "index.html"), "utf8");
        assert.match(category, /class="landing-detail landing-detail--films"/);
        assert.doesNotMatch(category, /class="landing-detail__image"/);
    }
    for (const [index, id] of [[1, "DMA9rvKoJFa"], [7, "DMS2ZhVsopw"]]) {
        assert.ok(weddings.indexOf(galleries.weddings[index].photo) < weddings.indexOf(`reel-${id}.mp4`));
        assert.ok(weddings.indexOf(`reel-${id}.mp4`) < weddings.indexOf(galleries.weddings[index + 1].photo));
    }
    for (const [slug, ids] of [["portraits", ["DHwBgouoHze", "DHq6mdRMQCV", "DHoLepVIFck"]], ["produse", ["DJZbSnjtHJC", "DQ9iZ8OjN8O"]], ["diverse-tematici", ["DeUH1OvoFE8", "DHtYsVMI2TZ", "DGaVgoBo1pF", "DB4BJXaIfMH", "DB9M0Uuolkx", "DBgmqO-IJvI", "DBbua_uos7O"]]]) {
        const page = await readFile(path.join(projectRoot, "dist", "photography", slug, "index.html"), "utf8");
        const gallery = page.match(/<section class="film-gallery content-section"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? "";
        for (const [index, id] of ids.entries()) {
            const video = gallery.indexOf(`reel-${id}.mp4`);
            assert.ok(video > gallery.indexOf(galleries[slug][index * 2 + 1].photo));
            assert.ok(video < gallery.indexOf(galleries[slug][index * 2 + 2].photo));
        }
        assert.equal((page.match(/<section class="film-gallery content-section"/g) ?? []).length, 1);
    }
    assert.doesNotMatch(weddings, /photography\/weddings\/wedding-\d{2}\.jpg/);
    const events = await readFile(path.join(projectRoot, "dist/photography/events-films/index.html"), "utf8");
    for (const id of ["DMA9rvKoJFa", "DfKnzpzRYV7", "DYr9MVHs0xo", "DMS2ZhVsopw"]) {
        assert.ok(events.includes(`src="../../videos/reel-${id}.mp4"`), id);
    }

    for (const [slug, ids] of [
        ["paste", ["DIRUHvSopHp", "DIbsIftISFG", "DIg2udaMb1y"]],
        ["portraits", ["DHwBgouoHze", "DHq6mdRMQCV", "DHoLepVIFck"]],
        ["produse", ["DJZbSnjtHJC", "DQ9iZ8OjN8O"]],
        ["couple", ["DNBaNe9t7Bm"]],
        ["diverse-tematici", ["DeUH1OvoFE8", "DHtYsVMI2TZ", "DGaVgoBo1pF", "DB4BJXaIfMH", "DB9M0Uuolkx", "DBgmqO-IJvI", "DBbua_uos7O"]],
        ["weddings", ["DMA9rvKoJFa", "DfKnzpzRYV7", "DYr9MVHs0xo", "DMS2ZhVsopw"]]
    ]) {
        const category = await readFile(path.join(projectRoot, "dist", "photography", slug, "index.html"), "utf8");
        assert.match(category, /class="landing-page film-catalog"/);
        assert.equal((category.match(/<source src="\.\.\/\.\.\/videos\/reel-/g) ?? []).length, ids.length);
        for (const id of ids) {
            assert.ok(category.includes(`src="../../videos/reel-${id}.mp4"`));
            assert.ok(category.includes(`poster="../../images/brand/photography/reels/${id}.jpg"`));
            await assert.doesNotReject(readFile(path.join(projectRoot, "dist", "videos", `reel-${id}.mp4`)));
            await assert.doesNotReject(readFile(path.join(projectRoot, "dist", "images", "brand", "photography", "reels", `${id}.jpg`)));
        }
        if (slug !== "weddings") {
            assert.match(category, /class="landing-detail landing-detail--films"/);
            assert.doesNotMatch(category, /class="landing-detail__image"/);
            assert.match(category, /<h1>[^<]+<\/h1>/);
            assert.ok(photography.includes(`href="../photography/${slug}/"`));
            assert.ok(photography.includes(`href="../photography/${slug}/">${slug === "paste" ? "Paști 2025" : slug === "produse" ? "Produs" : slug === "couple" ? "Cuplu" : slug === "portraits" ? "Portret" : "Diverse tematici"}</a>`));
        }
    }

    const christmas = await readFile(path.join(projectRoot, "dist/photography/craciun/index.html"), "utf8");
    const christmasRelated = christmas.match(/<section class="detail-related content-section">[\s\S]*?<\/section>/)?.[0] ?? "";
    for (const slug of ["weddings", "portraits", "events-films", "paste", "produse", "couple", "diverse-tematici"]) {
        assert.ok(christmasRelated.includes(`href="../../photography/${slug}/"`), slug);
    }
    assert.doesNotMatch(christmasRelated, /photography\/(?:craciun|family)\//);
    assert.match(christmas, /href="\.\.\/\.\.\/programari\/"/);
    assert.equal((christmas.match(/src="\.\.\/\.\.\/images\/brand\/photography\/christmas\/gallery-/g) || []).length, 6);
    for (let i = 1; i <= 6; i++) {
        const name = `gallery-${String(i).padStart(2, "0")}.jpg`;
        assert.ok(christmas.includes(`src="../../images/brand/photography/christmas/${name}"`));
        await assert.doesNotReject(readFile(path.join(projectRoot, "dist/images/brand/photography/christmas", name)));
    }
    for (const name of [
        "christmas-pet-portrait.jpg", "christmas-pet.jpg", "christmas-baby.jpg", "christmas-160.jpg",
        "christmas-02.jpg", "christmas-05.jpg", "christmas-08.jpg",
        "christmas-06.jpg", "christmas-07.jpg",
        ...[17, 58, 94, 113, 149, 151, 207, 208, 210, 242, 280, 367, 449].map((number) => `craciun-${number}.jpg`)
    ]) {
        const src = `src="../../images/brand/photography/christmas/${name}"`;
        assert.equal(christmas.split(src).length - 1, 1, name);
        await assert.doesNotReject(readFile(path.join(projectRoot, "dist/images/brand/photography/christmas", name)));
    }
    assert.doesNotMatch(christmas, /instagram\.com\/embed\.js|instagram-media|data-instgrm-permalink/);
    const reelIds = [
        "1", "DfZ71qNoxxL", "3", "DC1w8u8MWu3", "DDIDCByK6p7", "DDKXqF4qkxH", "DDPv2_7o1yr", "DDR-UDsIRL_",
        "DDaBSjmoqjv", "DDcgBsHom6s", "DDhfAj1IJ24", "DD7LTAAo3Jt", "DD9p5HRIA4B", "2", "DBjWPZkopSE", "C0APmDhMmsC", "ClZpElZjWQA"
    ];
    assert.match(christmas, /<p class="eyebrow">Atelierul lui Moș Crăciun<\/p>[\s\S]*?Atelierul lui <em>Moș Crăciun<\/em>[\s\S]*?Artă\. Emoție\. Amintiri\.[\s\S]*?Crăciun 2026 · În curând/);
    assert.doesNotMatch(christmas, /O POVESTE DE IARNĂ/);
    assert.match(christmas, /&amp;family=Great%20Vibes&amp;family=Jost/);
    assert.match(christmas, /<\/section>\s*<nav class="christmas-years content-section"[^>]*>\s*<a href="#craciun-2025">2025<\/a>\s*<a href="#craciun-2024">2024<\/a>\s*<a href="#craciun-2023">2023<\/a>\s*<a href="#craciun-2022">2022<\/a>\s*<\/nav>\s*<div class="christmas-gallery content-section">\s*<section class="christmas-edition" id="craciun-2025"/);
    for (const year of [2025, 2024, 2023, 2022]) {
        assert.ok(christmas.includes(`<h2 id="craciun-${year}-title"><span><span class="christmas-edition__name">Crăciun</span> <em>${year}</em></span></h2>`));
    }
    const edition2025 = christmas.match(/<section class="christmas-edition" id="craciun-2025"[\s\S]*?<\/section>/)?.[0] ?? "";
    const edition2024 = christmas.match(/<section class="christmas-edition" id="craciun-2024"[\s\S]*?<\/section>/)?.[0] ?? "";
    const edition2023 = christmas.match(/<section class="christmas-edition" id="craciun-2023"[\s\S]*?<\/section>/)?.[0] ?? "";
    const edition2022 = christmas.match(/<section class="christmas-edition" id="craciun-2022"[\s\S]*?<\/section>/)?.[0] ?? "";
    assert.equal((edition2025.match(/<img\b/g) ?? []).length, 28);
    assert.doesNotMatch(edition2024, /<img\b/);
    const editionReels = (edition) => Array.from(edition.matchAll(/<source src="\.\.\/\.\.\/videos\/christmas-reel-([^"]+)\.mp4"/g), ([, id]) => id);
    assert.deepEqual(editionReels(edition2025), ["DfZ71qNoxxL"]);
    assert.deepEqual(editionReels(edition2024), reelIds.slice(2, -3));
    assert.deepEqual(editionReels(edition2023), ["DBjWPZkopSE", "C0APmDhMmsC"]);
    assert.deepEqual(editionReels(edition2022), ["ClZpElZjWQA"]);
    const announcement = christmas.match(/<section class="christmas-announcement content-section"[\s\S]*?<\/section>/)?.[0] ?? "";
    const bookingLink = /class="text-link christmas-booking-link" href="\.\.\/\.\.\/programari\/">REZERVĂ ȘEDINȚA FOTO/;
    for (const section of [announcement, edition2025, edition2024, edition2023, edition2022]) {
        assert.match(section, bookingLink);
    }
    assert.deepEqual(editionReels(announcement), ["1"]);
    assert.match(announcement, /class="christmas-gallery__item christmas-gallery__item--video"[\s\S]*?<\/figure>\s*<a class="text-link christmas-booking-link"/);
    assert.match(announcement, /Crăciun 2025 · Din culise/);
    assert.match(announcement, /class="christmas-gallery__player" data-gallery-autoplay>/);
    assert.equal((christmas.match(/\bdata-gallery-autoplay\b/g) ?? []).length, 1);
    assert.equal((christmas.match(/Din culise<\/figcaption>/g) ?? []).length, 1);
    assert.equal((christmas.match(/>Amintiri de Crăciun<\/figcaption>/g) ?? []).length, reelIds.length - 1);
    assert.doesNotMatch(christmas, /christmas-01\.jpg/);
    const videos = christmas.match(/<video class="christmas-gallery__video"[^>]*>/g) ?? [];
    assert.equal(videos.length, reelIds.length);
    assert.equal((christmas.match(/\bdata-gallery-play\b/g) ?? []).length, reelIds.length);
    assert.equal((christmas.match(/\bdata-gallery-sound\b/g) ?? []).length, reelIds.length);
    for (const video of videos) {
        assert.match(video, /\bcontrols\b.*\bmuted\b.*\bpreload="none"/);
        assert.doesNotMatch(video, /\bautoplay\b/);
    }
    for (const id of reelIds) {
        const stem = `christmas-reel-${id}`;
        assert.ok(christmas.includes(`src="../../videos/${stem}.mp4"`));
        assert.ok(christmas.includes(`poster="../../images/brand/photography/christmas/reels/${stem}.jpg"`));
        await assert.doesNotReject(readFile(path.join(projectRoot, "dist/videos", `${stem}.mp4`)));
        await assert.doesNotReject(readFile(path.join(projectRoot, "dist/images/brand/photography/christmas/reels", `${stem}.jpg`)));
    }

    const css = await readFile(path.join(projectRoot, "dist/css/studio.css"), "utf8");
    assert.match(css, /@media \(max-width: 700px\) \{[\s\S]*?\.circle-arrow, \.listing-tile__arrow \{ width: auto; height: auto; border: 0;/);

    const detail = await readFile(path.join(projectRoot, "dist/photography/weddings/index.html"), "utf8");
    assert.match(detail, /href="\.\.\/\.\.\/photography\/"/);
    assert.match(detail, /<a href="\.\.\/\.\.\/photography\/craciun\/">Atelierul lui Moș Crăciun<\/a>/);
    assert.match(detail, /<a class="chapter-tile" href="\.\.\/\.\.\/photography\/craciun\/">\s*<img src="\.\.\/\.\.\/images\/brand\/photography\/christmas\/christmas-160\.jpg" alt="Atelierul lui Moș Crăciun"/);
    assert.match(detail, /class="chapter-tile__title">Atelierul lui Moș Crăciun<\/span>/);
    assert.match(detail, /href="\.\.\/\.\.\/css\/studio\.css\?v=[a-f0-9]{12}"/);
    assert.match(detail, /class="text-link__icon text-link__icon--leading"><svg class="arrow-icon arrow-icon--left"/);

    const booking = await readFile(path.join(projectRoot, "dist/programari/index.html"), "utf8");
    assert.match(booking, /<title>Rezervă o ședință foto \| Zvon Studio<\/title>/);
    assert.match(booking, /PHOTO BY M · ZVON STUDIO/);
    assert.match(booking, /<html lang="ro">/);
    assert.match(booking, /<a class="booking-intro__gallery" href="\.\.\/photography\/craciun\/">DESCOPERĂ GALERIA DE CRĂCIUN/);
    assert.match(booking, /src="\.\.\/images\/brand\/photography\/christmas\/christmas-pet-portrait\.jpg"[^>]*\/>[\s\S]*?<strong>Little<\/strong>/);
    assert.match(booking, /src="\.\.\/images\/brand\/photography\/christmas\/christmas-baby\.jpg"[^>]*\/>[\s\S]*?<strong>Signature<\/strong>/);
    assert.match(booking, /src="\.\.\/images\/brand\/photography\/christmas\/christmas-160\.jpg"[^>]*\/>[\s\S]*?<strong>Grand<\/strong>/);
    assert.match(booking, /<iframe[^>]+name="booking-calendar"[^>]+src="https:\/\/cal\.com\/atipic-concept-qwospx\/craciun-little\?embed=true&amp;attendeePhoneNumber=%2B40"/);
    for (const [slug, title, duration] of [["craciun-little", "Little", "45 min"], ["craciun-signature", "Signature", "1 h 20 min"], ["craciun-grand", "Grand", "2 h"]]) {
        assert.match(booking, new RegExp(`href="https://cal\\.com/atipic-concept-qwospx/${slug}\\?embed=true&amp;attendeePhoneNumber=%2B40" target="booking-calendar"`));
        assert.match(booking, new RegExp(`href="https://cal\\.com/atipic-concept-qwospx/${slug}\\?attendeePhoneNumber=%2B40" target="_blank"`));
        assert.match(booking, new RegExp(`${duration}</span><strong>${title}</strong>`));
    }
    assert.match(home, /href="\.\/programari\/"/);
    assert.match(detail, /href="\.\.\/\.\.\/programari\/"/);
});
